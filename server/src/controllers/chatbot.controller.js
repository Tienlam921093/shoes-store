// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: Express REST API, rule-based chatbot.

const sizeGuide = "Nike shoes in this demo usually support EU sizes 38-44.";

export function askChatbot(req, res) {
  const message = String(req.body.message || "").toLowerCase();

  let reply =
    "I can help you find sneakers, check sizes, explain shipping, or guide checkout.";

  if (message.includes("size") || message.includes("kích cỡ")) {
    reply = `${sizeGuide} If you are between two sizes, choose the larger size for running shoes.`;
  } else if (message.includes("ship") || message.includes("delivery") || message.includes("giao")) {
    reply = "Standard shipping takes 2-4 business days. Orders above $150 include free shipping.";
  } else if (message.includes("return") || message.includes("đổi") || message.includes("trả")) {
    reply = "You can request a return within 7 days if the shoes are unused and in original packaging.";
  } else if (message.includes("recommend") || message.includes("gợi ý")) {
    reply = "For daily use, try Air Max. For streetwear, try Dunk or Jordan. For light running, try React.";
  }

  res.json({ reply });
}
