// ============================================================
// ALEEZA KI DETAILS SIRF IS FILE MEIN BADLEIN
// Hussain: jab Aleeza details bheje, sirf ye file edit karni hai.
// Prices abhi DEMO placeholder hain, real charges aane par badal dein.
// ============================================================
window.ALEEZA = {
  name: "Aleeza",
  title: "Graphic Designer & Video Editor",
  tagline: "TikTok par dekha, ab order bhi yahin se karo",
  profileImage: "", // Aleeza ki photo ka path yahan, khaali ho to initial avatar dikhega
  tiktok: "https://www.tiktok.com/@aleeza_graphic_designer", // TikTok profile link
  whatsapp: "923709140593", // WhatsApp number, maslan 923001234567
  location: "Pakistan",
  software: ["CapCut", "Photoshop", "Illustrator", "Premiere Pro"], // DEMO, confirm karna hai
  customEditing: true,
  paymentMethods: ["Easypaisa", "JazzCash", "Bank transfer"],
  services: [
    { id:"tiktok-edit", icon:"🎬", name:"TikTok Video Editing", desc:"Hooks, captions, cuts aur sound sync ke saath scroll rokne wali edit.", price:1500, unit:"per video", delivery:"1-2 din", tag:"Sab se zyada order" },
    { id:"reels-edit", icon:"📱", name:"Reels & Shorts Editing", desc:"Instagram Reels aur YouTube Shorts ke liye tez, saaf aur stylish edit.", price:1200, unit:"per video", delivery:"1-2 din", tag:"" },
    { id:"poster", icon:"🎨", name:"Poster & Thumbnail Design", desc:"TikTok cover, YouTube thumbnail ya promo poster jo click karwaye.", price:800, unit:"per design", delivery:"1 din", tag:"" },
    { id:"logo", icon:"✒️", name:"Logo Design", desc:"Chhote business aur creators ke liye yaad rehne wala logo.", price:3000, unit:"per logo", delivery:"2-3 din", tag:"" },
    { id:"social-pack", icon:"📦", name:"Social Media Pack", desc:"10 posts ya stories ka complete design pack, aik hi style mein.", price:5000, unit:"per pack", delivery:"3-4 din", tag:"Value pack" },
    { id:"custom", icon:"💬", name:"Custom Editing / Design", desc:"Jo chahiye wo batao, Aleeza pehle confirm karegi phir kaam shuru hoga.", price:0, unit:"quote par", delivery:"baat karke", tag:"Custom" }
  ],
  samples: [
    // Aleeza ke work samples yahan add karein: { title:"", type:"Video edit", img:"" }
    { title:"TikTok edit", type:"TikTok edit", img:"" },
    { title:"Promo poster", type:"Poster design", img:"" },
    { title:"Thumbnail", type:"Thumbnail", img:"" },
    { title:"Logo", type:"Logo", img:"" }
  ],
  faqs: [
    { q:"Order kaise karoon?", a:"Service chuno, Drive link aur requirements likho, payment ki transaction ID aur asal screenshot lagao. Order number mil jayega." },
    { q:"Payment kaise hogi?", a:"Easypaisa, JazzCash ya bank transfer se. Payment ke baad transaction ID aur asal screenshot booking mein lagana hai, phir Aleeza verify karegi." },
    { q:"Delivery kitne din mein milegi?", a:"Har service ke saath delivery time likha hai. Rush chahiye ho to requirements mein likh do." },
    { q:"Custom kaam ho sakta hai?", a:"Bilkul, Custom wali service chuno aur requirements mein sab likh do." }
  ]
};
