import { connectDB, disconnectDB } from '../config/db.js';
import { Package, Platform, Store, Task } from '../models/index.js';

await connectDB();
const pkgs = await Package.find().sort({ investment: 1 });
if (pkgs.length < 4) throw new Error('Pehle npm run seed chalayein');

const data = [
  { name: 'Amazon', status: 'active', theme: { from: '#073b9d', to: '#168df2' }, allowFrom: 0,
    description: 'Review products and shopping experience on Amazon.',
    stores: [
      ['LuxeHome Store', 'Home & Kitchen', 4.2, '1,280', '500+', 'image'],
      ['PetCare Store', 'Pet Supplies', 4.1, '960', '300+', 'video'],
      ['TrendyTech Store', 'Electronics & Accessories', 4.3, '2,150', '1K+', 'link'],
    ] },
  { name: 'Shopify', status: 'coming_soon', theme: { from: '#0f4c5c', to: '#3b9c6e' }, allowFrom: 1,
    description: 'Review stores and products from Shopify platform.',
    stores: [['LumiNest', 'Home Decor', 4.3, '420', '250+', 'image'], ['GlowKart', 'Beauty', 4.1, '680', '500+', 'image'], ['Pawify', 'Pet Supplies', 4.4, '310', '400+', 'image']] },
  { name: 'Daraz', status: 'coming_soon', theme: { from: '#f85606', to: '#ff9a3c' }, allowFrom: 2,
    description: 'Share your experience about products and services on Daraz.',
    stores: [['Amin Traders', 'Home & Kitchen', 4.5, '34.2K', '100K+', 'image'], ['Al-Fatah Official Store', 'Groceries', 4.4, '52.1K', '200K+', 'image'], ['Hum Mart', 'Health & Beauty', 4.3, '18.6K', '50K+', 'image']] },
  { name: 'Temu', status: 'coming_soon', theme: { from: '#fb6b00', to: '#ff9f43' }, allowFrom: 3,
    description: 'Review products and shopping experience on Temu.',
    stores: [['Baseus Official Store', 'Consumer Electronics', 4.8, '118.6K', '1M+', 'image'], ['MINISO Official Store', 'Home & Lifestyle', 4.7, '92.4K', '500K+', 'image'], ['UGREEN Official Store', 'Electronics', 4.8, '76.3K', '600K+', 'image']] },
];

let order = 1;
for (const d of data) {
  const allowed = pkgs.slice(d.allowFrom).map((p) => p._id); // cumulative: P1 Amazon, P2 + Shopify...
  const platform = await Platform.findOneAndUpdate(
    { name: d.name },
    { $setOnInsert: { name: d.name, status: d.status, theme: d.theme, description: d.description, order: order++ },
      $set: { allowedPackageIds: pkgs.filter((_, i) => i >= d.allowFrom ? true : false).map((p) => p._id) } },
    { upsert: true, new: true }
  );
  let so = 1;
  for (const [name, category, rating, reviewsCount, productsCount, type] of d.stores) {
    const store = await Store.findOneAndUpdate(
      { platform: platform._id, name },
      { $setOnInsert: { platform: platform._id, name, category, rating, reviewsCount, productsCount, verified: true, displayOrder: so++, description: `${name} offers quality products on ${d.name}.` } },
      { upsert: true, new: true }
    );
    const base = {
      store: store._id, title: `Review ${name}`, type, status: 'active', payment: 50,
      bonusEnabled: name === 'LuxeHome Store', bonusAmount: 10,
      instructions: 'Complete the step, then rate the store honestly.',
      minViewSeconds: 10, minAwaySeconds: 15, minReviewChars: 20,
    };
    if (type === 'image') base.imageUrls = ['https://picsum.photos/seed/' + encodeURIComponent(name) + '/800/600'];
    if (type === 'video') { base.videoUrl = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'; base.videoDuration = 5; }
    if (type === 'link') { base.linkUrl = 'https://www.amazon.com'; base.linkTitle = 'Open the store page'; }
    await Task.updateOne({ store: store._id }, { $setOnInsert: base }, { upsert: true });
  }
}
console.log('Catalog seeded');
await disconnectDB();