import { Property, Order, Application, QualityCheckProcess } from './types';

export const DEFAULT_ORDER_ITEMS = [
  { id: 'A1', category: 'A 手配/予約', name: '足場(組立/解体)', leadTime: 14 },
  { id: 'A2', category: 'A 手配/予約', name: 'クレーン(上棟)', leadTime: 30 },
  { id: 'A3', category: 'A 手配/予約', name: '産廃', leadTime: 7 },
  { id: 'A4', category: 'A 手配/予約', name: '仮設トイレ', leadTime: 7 },
  { id: 'A5', category: 'A 手配/予約', name: '仮設電気/水道', leadTime: 14 },
  { id: 'A6', category: 'A 手配/予約', name: '吹付断熱(施工日)', leadTime: 14 },
  { id: 'A7', category: 'A 手配/予約', name: '気密測定(測定日/予備日)', leadTime: 14 },
  
  { id: 'B1', category: 'B 躯体/外装', name: 'プレカット', leadTime: 30 },
  { id: 'B2', category: 'B 躯体/外装', name: '金物', leadTime: 30 },
  { id: 'B3', category: 'B 躯体/外装', name: '合板', leadTime: 30 },
  { id: 'B4', category: 'B 躯体/外装', name: 'ルーフィング', leadTime: 30 },
  { id: 'B5', category: 'B 躯体/外装', name: '透湿防水シート', leadTime: 30 },
  { id: 'B6', category: 'B 躯体/外装', name: '防水テープ', leadTime: 30 },
  { id: 'B7', category: 'B 躯体/外装', name: '屋根材/役物', leadTime: 30 },
  { id: 'B8', category: 'B 躯体/外装', name: '外壁材/役物', leadTime: 30 },
  { id: 'B9', category: 'B 躯体/外装', name: 'シーリング', leadTime: 30 },
  { id: 'B10', category: 'B 躯体/外装', name: '雨樋', leadTime: 30 },
  { id: 'B11', category: 'B 躯体/外装', name: 'サッシ一式', leadTime: 45 },
  { id: 'B12', category: 'B 躯体/外装', name: '玄関ドア', leadTime: 45 },

  { id: 'C1', category: 'C 住設/設備', name: 'UB', leadTime: 30 },
  { id: 'C2', category: 'C 住設/設備', name: 'キッチン', leadTime: 30 },
  { id: 'C3', category: 'C 住設/設備', name: '洗面', leadTime: 30 },
  { id: 'C4', category: 'C 住設/設備', name: 'トイレ', leadTime: 30 },
  { id: 'C5', category: 'C 住設/設備', name: '給湯器', leadTime: 30 },
  { id: 'C6', category: 'C 住設/設備', name: '換気本体/ダクト', leadTime: 30 },
  { id: 'C7', category: 'C 住設/設備', name: '分電盤関連', leadTime: 30 },
  { id: 'C8', category: 'C 住設/設備', name: 'エアコンスリーブ', leadTime: 30 },

  { id: 'D1', category: 'D 内装', name: '石膏ボード', leadTime: 10 },
  { id: 'D2', category: 'D 内装', name: 'フローリング', leadTime: 21 },
  { id: 'D3', category: 'D 内装', name: '建具', leadTime: 21 },
  { id: 'D4', category: 'D 内装', name: 'クロス', leadTime: 21 },
  { id: 'D5', category: 'D 内装', name: '照明', leadTime: 21 },

  { id: 'E1', category: 'E 外構', name: '外構業者(着手日)', leadTime: 30 },
];

export const QUALITY_CHECK_STEPS: QualityCheckProcess[] = [
  {
    id: 'foundation',
    name: '基礎',
    items: [
      { id: 'f1', text: '根切り深さ', requiredPhoto: true },
      { id: 'f2', text: '砕石厚転圧', requiredPhoto: true },
      { id: 'f3', text: '捨てコンレベル', requiredPhoto: true },
      { id: 'f4', text: '配筋径ピッチ', requiredPhoto: true },
      { id: 'f5', text: 'かぶり40以上', requiredPhoto: true, requiredNumber: true, unit: 'mm', min: 40 },
      { id: 'f6', text: '人通口補強', requiredPhoto: true },
      { id: 'f7', text: 'HD位置', requiredPhoto: true },
      { id: 'f8', text: 'アンカー芯ズレ±10', requiredPhoto: true, requiredNumber: true, unit: 'mm', min: -10, max: 10 },
      { id: 'f9', text: 'スリーブ位置高さ', requiredPhoto: true },
      { id: 'f10', text: '打設前清掃', requiredPhoto: true },
      { id: 'f11', text: '天端レベル', requiredPhoto: true, requiredNumber: true, unit: 'mm' },
      { id: 'f12', text: 'ジャンカ補修記録', requiredPhoto: true },
    ]
  },
  {
    id: 'framing',
    name: '上棟',
    items: [
      { id: 'fr1', text: '土台アンカー増締', requiredPhoto: true },
      { id: 'fr2', text: '床合板釘ピッチ', requiredPhoto: true },
      { id: 'fr3', text: '金物種類位置ビス本数', requiredPhoto: true, doubleCheck: true },
      { id: 'fr4', text: '筋交い向き金物', requiredPhoto: true },
      { id: 'fr5', text: '構造用合板釘ピッチ', requiredPhoto: true },
      { id: 'fr6', text: '火打', requiredPhoto: true },
      { id: 'fr7', text: '梁せい方向=プレカット照合', requiredPhoto: true },
    ]
  },
  {
    id: 'waterproof',
    name: '雨仕舞/防水',
    items: [
      { id: 'w1', text: 'ルーフィング重ね', requiredPhoto: true },
      { id: 'w2', text: '谷部二重処理', requiredPhoto: true },
      { id: 'w3', text: '透湿防水シート重ね150', requiredPhoto: true, requiredNumber: true, unit: 'mm', min: 150 },
      { id: 'w4', text: 'サッシ防水テープ順序', requiredPhoto: true },
      { id: 'w5', text: '貫通部防水', requiredPhoto: true },
      { id: 'w6', text: 'バルコニー立上り端部', requiredPhoto: true },
    ]
  },
  {
    id: 'insulation',
    name: '吹付断熱',
    items: [
      { id: 'i1', text: '施工前:配線配管完了', requiredPhoto: true },
      { id: 'i2', text: '壁厚最薄', requiredPhoto: true, requiredNumber: true, unit: 'mm' },
      { id: 'i3', text: '屋根/天井厚最薄', requiredPhoto: true, requiredNumber: true, unit: 'mm' },
      { id: 'i4', text: '筋交い裏欠損なし', requiredPhoto: true },
      { id: 'i5', text: 'サッシ周囲欠損なし', requiredPhoto: true },
      { id: 'i6', text: '気流止め', requiredPhoto: true },
      { id: 'i7', text: 'UB上断熱連続', requiredPhoto: true },
      { id: 'i8', text: '削りすぎ=規定未満ゼロ', requiredPhoto: true },
    ]
  },
  {
    id: 'airtight',
    name: '気密測定',
    items: [
      { id: 'a1', text: '前日貫通処理', requiredPhoto: true },
      { id: 'a2', text: '点検口パッキン', requiredPhoto: false },
      { id: 'a3', text: 'スリーブ気密', requiredPhoto: true },
      { id: 'a4', text: '測定C値', requiredPhoto: true, requiredNumber: true, unit: 'cm2/m2' },
      { id: 'a5', text: '未達時:是正箇所の選択式記録', requiredPhoto: true },
    ]
  },
  {
    id: 'equipment',
    name: '設備',
    items: [
      { id: 'e1', text: '配管勾配確認', requiredPhoto: true },
      { id: 'e2', text: '通水テスト', requiredPhoto: true },
    ]
  },
  {
    id: 'finish',
    name: '仕上げ',
    items: [
      { id: 'fi1', text: '傷・汚れチェック', requiredPhoto: true },
      { id: 'fi2', text: '建具開閉確認', requiredPhoto: false },
    ]
  },
  {
    id: 'handover',
    name: '引渡し',
    items: [
      { id: 'h1', text: '鍵引渡し', requiredPhoto: true },
      { id: 'h2', text: '設備説明完了', requiredPhoto: false },
    ]
  }
];
