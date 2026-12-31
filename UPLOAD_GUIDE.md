# বর্ণতরণ এক্সটেনশন – আপলোড ও নিজে চেক করার গাইড

এই গাইডে আছে কোন ফাইল কোথায় আপলোড করবেন আর সাবমিটের আগে কী কী নিজে চেক করবেন। লিস্টিংয়ের লেখা (নাম, ছোট ও বড় বর্ণনা, single purpose, search terms) আর প্রতিটি স্টোরের বিস্তারিত ধাপ আছে [`STORE_LISTING.md`](STORE_LISTING.md)-এ।

## ১. আগে ফাইলগুলো নামান

**জিপ ফাইল** – [GitHub Releases](https://github.com/TajkirHossen-14/Bornotoron/releases) পেজ থেকে:

- Edge আর Opera-র জন্য: `bornotoron-chromium-1.0.0.zip`
- Firefox-এর জন্য: `bornotoron-firefox-1.0.0.zip`

**ছবি আর আইকন** – রিপোর `store-assets/` ফোল্ডার থেকে:

| ফাইল | মাপ | কোথায় লাগবে |
|---|---|---|
| `icon-300x300.png` | 300×300 | Edge logo, Opera icon |
| `light-1280x800.png` | 1280×800 | Edge আর Firefox স্ক্রিনশট (লাইট) |
| `dark-1280x800.png` | 1280×800 | Edge আর Firefox স্ক্রিনশট (ডার্ক) |
| `light-612x408.png` | 612×408 | Opera স্ক্রিনশট (লাইট) |
| `dark-612x408.png` | 612×408 | Opera স্ক্রিনশট (ডার্ক) |
| `popup-light.png`, `popup-dark.png` | 760×1120 | শুধু README-র ছবি, স্টোরে লাগে না |

## ২. কোন স্টোরে কী আপলোড করবেন

### Microsoft Edge Add-ons

- সাইন ইন: https://partner.microsoft.com/dashboard/microsoftedge/
- এক্সটেনশন প্যাকেজ: `bornotoron-chromium-1.0.0.zip`
- Logo: `store-assets/icon-300x300.png`
- স্ক্রিনশট: `store-assets/light-1280x800.png`, `store-assets/dark-1280x800.png`
- Category: Productivity
- বর্ণনা, single purpose, privacy URL, notes: `STORE_LISTING.md` থেকে কপি করুন।
- জমা দেওয়ার পর রিভিউতে ৭ কার্যদিবস পর্যন্ত লাগতে পারে।

### Firefox Add-ons (AMO)

- সাইন ইন: https://addons.mozilla.org/developers/
- **Submit a New Add-on** → **On this site**
- এক্সটেনশন প্যাকেজ: `bornotoron-firefox-1.0.0.zip`
- Category: Language Support (শুধু এই একটি)
- License: MIT
- Summary আর Description: `STORE_LISTING.md` থেকে কপি করুন।
- স্ক্রিনশট: চাইলে `light-1280x800.png` আর `dark-1280x800.png` (AMO-তে ঐচ্ছিক)
- Source code জমা দিতে হবে না; কোড খোলা আর unminified।
- Privacy policy URL দিন: `https://github.com/TajkirHossen-14/Bornotoron/blob/Main/PRIVACY.md`

### Opera add-ons

- সাইন ইন: https://addons.opera.com/developer/
- **Upload Extensions** ফর্ম খুলুন
- এক্সটেনশন প্যাকেজ: `bornotoron-chromium-1.0.0.zip`
- Category: Productivity
- License: MIT
- স্ক্রিনশট: `store-assets/light-612x408.png`, `store-assets/dark-612x408.png`
- Icon: `store-assets/icon-300x300.png`
- Summary আর Description: `STORE_LISTING.md` থেকে কপি করুন।

### Chrome আর Brave (স্টোর নয়, নিজে ইনস্টল)

1. `bornotoron-chromium-1.0.0.zip` নামিয়ে একটি স্থায়ী ফোল্ডারে এক্সট্র্যাক্ট করুন।
2. ব্রাউজারে `chrome://extensions` বা `brave://extensions` খুলুন।
3. **Developer mode** চালু করুন।
4. **Load unpacked** ক্লিক করে এক্সট্র্যাক্ট করা ফোল্ডারটি (যেখানে `manifest.json` আছে) বেছে নিন।

## ৩. সাবমিটের আগে নিজে চেক করুন

### Chrome বা Edge-এ টেস্ট

1. `chrome://extensions` বা `edge://extensions` খুলুন → Developer mode চালু করুন → **Load unpacked** → প্রজেক্টের `extension/` ফোল্ডার বেছে নিন।
2. টুলবারের আইকনে ক্লিক করুন। নতুন পপআপে **Ami banglay likhchi → আমি বাংলায় লিখছি** দেখা যাবে।
3. Banglish লিখে দেখুন: সঙ্গে সঙ্গে বাংলা আসে কি না। `amar bon bhalo ache` লিখলে অ্যাম্বিগুয়াস শব্দে বিকল্প/বিন্দু আসে কি না।
4. থিম বদলান (উপরের ডান কোণের বোতাম)। লাইটে ব্র্যান্ড রঙ `#04684c`, ডার্কে `#52cc9d` আছে কি না দেখুন।
5. কপি করুন, মুছুন, পপআপ বন্ধ করে আবার খুলুন – খসড়া ফিরে আসে কি না দেখুন।
6. **পূর্ণ পেজে খুলুন** বোতামে ক্লিক করুন – পেজে একই লেখা, থিম আর হিস্টোরি আছে কি না দেখুন।
7. পপআপে কোনো অনুভূমিক স্ক্রল নেই আর কনসোলে কোনো ত্রুটি নেই দেখুন (ডান ক্লিক → Inspect)।

### Firefox-এ টেস্ট

1. `about:debugging#/runtime/this-firefox` খুলুন।
2. **Load Temporary Add-on…** ক্লিক করে এক্সট্র্যাক্ট করা Firefox ফোল্ডার বা জিপের `manifest.json` বাছুন।
3. টুলবারের আইকনে ক্লিক করে পপআপ দেখুন; উপরের ২–৭ ধাপ একই রকম।

### প্যাকেজ যাচাই

- যেকোনো সময় প্যাকেজ বানাতে: `python build_extension.py`
- Firefox প্যাকেজের জন্য: `web-ext lint` (আগের রানে ০ error, ০ warning, ০ notice এসেছে)

## ৪. সাবমিটের পরে

- স্টোর অনুমোদন দিলে `README.md` আর `README.bn.md`-তে "Store links will be added here when each listing is live" লেখার জায়গায় লিস্টিংয়ের লিংক বসান।
- Vercel (`bornotoron.vercel.app`) আপডেটেড আছে। Netlify (`bornotoron.netlify.app`) এখনো পুরনো ডিপ্লয় দেখায়; Netlify ড্যাশবোর্ড থেকে একবার **Trigger deploy** করলে নতুন কোড যাবে।
