import qrcode from "qrcode";
const url = "https://yourapp.vercel.app/ping/cat123"; // Replace with your actual domain
qrcode.toFile("cat123.png", url, { width: 400 }, (err) => {
  if (err) throw err;
  console.log("✅ QR saved as cat123.png");
});
