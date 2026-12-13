/* =====================================================================
   CINEMERGENT  –  AA EK J FILE MA BADHU CHANGE KARVANU CHE
   (Video add karvo, phone number, Instagram, email – badhu ahiya)
   Easy rasto: website-link/admin.html kholo, tya thi video umero ane Copy karo.
   ===================================================================== */

/* ---------- 1) TAMARI DETAILS ---------- */
const SITE = {
  name: "Cinemergent",
  owner: "Svayam Vadher",
  city: "Surat, Gujarat",

  // Phone number: 10 digit lakho, quotes " " ni andar. Example: "9876543210"
  phone: "9016450869",

  // WhatsApp number (mostly phone jevo j). Example: "9876543210"
  whatsapp: "9016450869",

  email: "Cinemergent8866@gmail.com",
  instagram: "https://www.instagram.com/cinemergent/",

  // YouTube channel link hoy to ahiya muko, nahi to "" rehva do
  youtube: ""
};

/* ---------- 2) VIDEOS ----------
   NAVO VIDEO ADD KARVA:
   niche ni ek line copy karo, VIDEOS [ ] ni andar paste karo,
   ane title, link (YouTube athva Instagram Reel), category badlo.
   Line na ante comma ( , ) bhulta nahi.

   Category aa mathi koi pan ek lakho (spelling same rakho):
   "Films"  "Reels"  "Brand Ads"  "Commercials"  "Events"  "Visuals"

   YouTube ke Instagram link koi pan chale:
   https://youtu.be/xxxxxxxxxxx
   https://youtube.com/shorts/xxxxxxxxxxx
   https://www.instagram.com/reel/xxxxxxxxxxx/

   featured: true  lakhso to e video upar "Showreel" button ma chalse (fakt ek ma lakho).
   Je video sauthi upar lakhso te website par pehlo dekhase.
------------------------------------------------------------------------ */

const VIDEOS = [

  { title: "Zestopia Game Zone – Ad Shoot & BTS", link: "https://www.instagram.com/reel/Dgch-1etJJb/", category: "Commercials", thumb: "thumbs/Dgch-1etJJb.jpg", featured: true },
  { title: "Vatsal Diam – HPHT Diamond Commercial", link: "https://www.instagram.com/reel/DcJBQWGR9up/", category: "Commercials", thumb: "thumbs/DcJBQWGR9up.jpg" },
  { title: "Vatsal Diam – Precision & Craftsmanship", link: "https://www.instagram.com/reel/DbIqR-dBwpf/", category: "Visuals", thumb: "thumbs/DbIqR-dBwpf.jpg" },
  { title: "Narmada Villa – Keshav Developers (Surat)", link: "https://www.instagram.com/reel/DcJD6sQSGr-/", category: "Brand Ads", thumb: "thumbs/DcJD6sQSGr-.jpg" },
  { title: "V - The Restaurant – Food & Dining Promo", link: "https://www.instagram.com/reel/DDZJGTYPs6z/", category: "Brand Ads", thumb: "thumbs/DDZJGTYPs6z.jpg" },
  { title: "Rebounce Surat – Promo Campaign", link: "https://www.instagram.com/reel/C6jK6A2hTVp/", category: "Brand Ads", thumb: "thumbs/C6jK6A2hTVp.jpg" },
  { title: "Rebounce Surat – Relatable Monologue Reel", link: "https://www.instagram.com/reel/C5tNgB-xInP/", category: "Reels", thumb: "thumbs/C5tNgB-xInP.jpg" },
  { title: "Rebounce Surat – Fun & Bowling Reel", link: "https://www.instagram.com/reel/C6V5P-NPutl/", category: "Reels", thumb: "thumbs/C6V5P-NPutl.jpg" },
  { title: "Rebounce Surat – Friends Challenge Reel", link: "https://www.instagram.com/reel/C6RHw3zqOh4/", category: "Reels", thumb: "thumbs/C6RHw3zqOh4.jpg" },

];
