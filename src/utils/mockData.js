// Mock data for the fallback hybrid approach
export const mockResponseText = `Thuật toán để vẽ 10 hình tròn đồng tâm:

1. **Khởi tạo**: Đặt bán kính ban đầu \`r = 10\`.
2. **Vòng lặp**: Sử dụng vòng lặp \`while\` để kiểm tra điều kiện \`r <= 100\`.
3. **Thực thi lệnh vẽ**: Trong mỗi vòng lặp, gọi lệnh vẽ đường tròn (\`._circle\`) của AutoCAD tại tọa độ tâm \`(0,0)\` với bán kính \`r\`.
4. **Tăng giá trị**: Sau khi vẽ xong một hình tròn, tăng bán kính \`r\` lên thêm 10mm (\`r = r + 10\`).
5. **Kết thúc**: Khi \`r > 100\`, vòng lặp dừng lại. Gọi \`princ\` để thoát script gọn gàng.

Dưới đây là đoạn script AutoLISP hoàn chỉnh:

\`\`\`lisp
;; Đoạn code AutoLISP vẽ 10 hình tròn đồng tâm
(defun c:DrawConcentricCircles ()
  (setq r 10)
  (while (<= r 100)
    (command "._circle" "0,0" r)
    (setq r (+ r 10))
  )
  (princ)
)
\`\`\`
`;

export function getMockResponseStream() {
  const encoder = new TextEncoder();
  
  const customReadable = new ReadableStream({
    async start(controller) {
      const chunks = mockResponseText.split(' ');
      
      for (let i = 0; i < chunks.length; i++) {
        // Giả lập độ trễ của AI streaming (khoảng 30-80ms mỗi từ)
        await new Promise(resolve => setTimeout(resolve, Math.random() * 50 + 30));
        
        // Theo chuẩn format của ai-sdk (0: text chunk)
        const chunkText = chunks[i] + (i < chunks.length - 1 ? ' ' : '');
        const formattedChunk = `0:"${chunkText.replace(/"/g, '\\"')}"\n`;
        
        controller.enqueue(encoder.encode(formattedChunk));
      }
      controller.close();
    },
  });

  return customReadable;
}
