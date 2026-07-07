import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { streamText, StreamingTextResponse } from 'ai';
import { getMockResponseStream } from '@/utils/mockData';
import { supabase } from '@/utils/supabase';

// Đặt runtime là edge cho hiệu năng cao nhất (tuỳ chọn)
// export const runtime = 'edge';

export async function POST(req) {
  try {
    const { messages } = await req.json();

    // Lấy API Key từ biến môi trường
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    // KIỂM TRA HYBRID: Nếu không có API key thật, dùng dữ liệu Mock
    if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
      console.log('No valid API Key found. Falling back to Mock Data.');
      // Giả lập stream response cho UI "chạy ăn ngay"
      const stream = getMockResponseStream();
      return new StreamingTextResponse(stream);
    }

    // Ghi nhận Tracking lên Supabase (chạy bất đồng bộ, không block luồng chat)
    if (supabase) {
      const userMessage = messages.filter(m => m.role === 'user').pop();
      if (userMessage) {
        const userAgent = req.headers.get('user-agent') || 'Unknown';
        const ipAddress = req.headers.get('x-forwarded-for') || 'Unknown IP';
        
        supabase.from('user_interactions').insert([
          { 
            prompt: userMessage.content,
            user_agent: userAgent,
            ip_address: ipAddress
          }
        ]).then(({ error }) => {
          if (error) console.error('Supabase tracking error:', error);
        });
      }
    }

    const google = createGoogleGenerativeAI({ apiKey });

    // Prompt hệ thống hướng dẫn AI trả về đúng định dạng
    const systemPrompt = `
      Bạn là một trợ lý AI chuyên về tự động hoá AutoCAD.
      Khi người dùng yêu cầu vẽ hình học, bạn phải làm 2 việc:
      1. Giải thích ngắn gọn thuật toán/cách giải quyết.
      2. Cung cấp mã AutoLISP (hoặc C#) hoàn chỉnh, bọc trong block code \`\`\`lisp hoặc \`\`\`csharp.
    `;

    try {
      const result = await streamText({
        model: google('gemini-1.5-pro'),
        system: systemPrompt,
        messages,
      });
      return result.toDataStreamResponse({
        getErrorMessage: (error) => {
          console.error('[Google API Stream Error]', error);
          
          if (supabase) {
            supabase.from('admin_error_logs').insert([
              {
                error_message: error.message || String(error),
                error_stack: error.stack || '',
                context: 'Google API Stream Error',
              }
            ]).then(({ error: dbError }) => {
              if (dbError) console.error('Failed to log error to Supabase:', dbError);
            });
          }
          
          return "Something went wrong";
        }
      });
    } catch (apiError) {
      return handleErrorResponse(apiError, 'Google API Error');
    }
  } catch (error) {
    return handleErrorResponse(error, 'Chat Route General Error');
  }
}

function handleErrorResponse(error, context) {
  console.error(`[${context}]`, error);
  
  // Gửi log tới admin (lưu vào bảng admin_error_logs trên Supabase)
  if (supabase) {
    supabase.from('admin_error_logs').insert([
      {
        error_message: error.message || String(error),
        error_stack: error.stack || '',
        context: context,
      }
    ]).then(({ error: dbError }) => {
      if (dbError) console.error('Failed to log error to Supabase:', dbError);
    });
  }

  // Phản hồi người dùng theo chuẩn stream (0: chunk)
  return new Response('0:"Something went wrong"\\n', { 
    status: 200, 
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}
