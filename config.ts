import type { PromoConfig, ShippingRate } from './types';

// إعدادات متجر كراميلا ستور — يمكن تعديل القيم هنا مباشرة
export const SHEET_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vR20_lv405lqjF_dgEOjk37ofCyrELvU3lohbXvl0PTJLRWD6O_Aym_vhUKVA5I42aoAJsu-U7-I3H3/pub?output=csv';

// رابط CSV لتاب أسعار الشحن (الأعمدة: governorate, price, note)
export const SHIPPING_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vR20_lv405lqjF_dgEOjk37ofCyrELvU3lohbXvl0PTJLRWD6O_Aym_vhUKVA5I42aoAJsu-U7-I3H3/pub?gid=1385233050&single=true&output=csv';

// رابط CSV لتاب إعدادات الخصم promo (الأعمدة: key, value)
export const PROMO_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vR20_lv405lqjF_dgEOjk37ofCyrELvU3lohbXvl0PTJLRWD6O_Aym_vhUKVA5I42aoAJsu-U7-I3H3/pub?gid=709884297&single=true&output=csv';

// رقم واتساب المتجر بصيغة دولية بدون + أو مسافات
export const WHATSAPP_NUMBER = '201505244249';

// إعدادات الخصم الافتراضية (تُستخدم عند فراغ PROMO_CSV_URL أو تعذّر تحميله)
export const ENABLE_DISCOUNT = true;
export const DISCOUNT_AMOUNT = 25;
export const DEFAULT_PROMO_CONFIG: PromoConfig = {
  enabled: ENABLE_DISCOUNT,
  label: 'خصم الترحيب',
  type: 'fixed',
  value: DISCOUNT_AMOUNT,
  minOrderAmount: 0,
};

// الحد الأدنى للشحن المجاني داخل مدينة الشروق
export const FREE_SHOROUK_THRESHOLD = 300;

// شعار المتجر (يمكن تغييره بأي رابط صورة خارجي أو مسار محلي)
export const LOGO_URL = '/assets/aistudio/Gemini_Generated_Image_1f7517f2.jpeg';

export const STORE_NAME = 'كراميلا ستور';
export const STORE_NAME_EN = 'Caramella Store';
export const STORE_TAGLINE = 'للدباديب والمجّات والهدايا والأدوات المنزلية';

export const BOOKING_DISCLAIMER =
  'ملاحظة: الطلب بنظام الحجز، وسيتم مراجعة التوافر وتأكيد سعر الشحن النهائي (لأن أسعار الشحن قابلة للتغيير حسب الوزن والحجم) عبر واتساب. داخل الشروق الدفع عند الاستلام، ولباقي المحافظات يتطلب ديبوزيت لتأكيد الحجز.';

export const FALLBACK_SHIPPING_RATES: ShippingRate[] = [
  {
    governorate: 'مدينة الشروق',
    price: 0,
    note: 'مجاني فوق 300 ج.م — الدفع عند الاستلام',
    group: 'داخل مدينة الشروق',
    isShorouk: true,
  },
  // القاهرة الكبرى
  { governorate: 'القاهرة', price: 80, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'القاهرة والجيزة' },
  { governorate: 'الجيزة', price: 80, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'القاهرة والجيزة' },
  // الإسكندرية والدلتا والقناة ومطروح
  { governorate: 'الإسكندرية', price: 95, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'الإسكندرية والدلتا والقناة' },
  { governorate: 'القليوبية', price: 95, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'الإسكندرية والدلتا والقناة' },
  { governorate: 'الشرقية', price: 95, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'الإسكندرية والدلتا والقناة' },
  { governorate: 'الدقهلية', price: 95, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'الإسكندرية والدلتا والقناة' },
  { governorate: 'الغربية', price: 95, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'الإسكندرية والدلتا والقناة' },
  { governorate: 'المنوفية', price: 95, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'الإسكندرية والدلتا والقناة' },
  { governorate: 'كفر الشيخ', price: 95, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'الإسكندرية والدلتا والقناة' },
  { governorate: 'البحيرة', price: 95, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'الإسكندرية والدلتا والقناة' },
  { governorate: 'دمياط', price: 95, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'الإسكندرية والدلتا والقناة' },
  { governorate: 'الإسماعيلية', price: 95, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'الإسكندرية والدلتا والقناة' },
  { governorate: 'بورسعيد', price: 95, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'الإسكندرية والدلتا والقناة' },
  { governorate: 'السويس', price: 95, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'الإسكندرية والدلتا والقناة' },
  { governorate: 'مطروح', price: 95, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'الإسكندرية والدلتا والقناة' },
  // الصعيد والمحافظات الحدودية
  { governorate: 'الفيوم', price: 110, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'محافظات الصعيد' },
  { governorate: 'بني سويف', price: 110, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'محافظات الصعيد' },
  { governorate: 'المنيا', price: 110, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'محافظات الصعيد' },
  { governorate: 'أسيوط', price: 110, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'محافظات الصعيد' },
  { governorate: 'سوهاج', price: 110, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'محافظات الصعيد' },
  { governorate: 'قنا', price: 110, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'محافظات الصعيد' },
  { governorate: 'البحر الأحمر', price: 110, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'محافظات الصعيد' },
  { governorate: 'الوادي الجديد', price: 110, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'محافظات الصعيد' },
  // الأقصر وأسوان
  { governorate: 'الأقصر', price: 130, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'الأقصر وأسوان' },
  { governorate: 'أسوان', price: 130, note: 'يتطلب ديبوزيت لتأكيد الحجز', group: 'الأقصر وأسوان' },
];
