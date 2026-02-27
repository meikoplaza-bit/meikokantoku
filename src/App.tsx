/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  LayoutGrid, 
  ClipboardCheck, 
  Package, 
  FileText, 
  Sun, 
  Battery, 
  AlertCircle, 
  ChevronRight, 
  Plus, 
  Camera, 
  CheckCircle2, 
  XCircle, 
  Lock, 
  ArrowLeft,
  Calendar,
  MapPin,
  Home,
  Trash2,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from './store';
import { Property, Order, Application, QualityCheckProcess, QualityCheckResult, SolarBatteryCheck } from './types';
import { QUALITY_CHECK_STEPS } from './constants';

// --- Components ---

const ProgressBar = ({ progress }: { progress: number }) => (
  <div className="w-full bg-zinc-200 rounded-full h-2">
    <div 
      className="bg-emerald-500 h-2 rounded-full transition-all duration-500" 
      style={{ width: `${progress}%` }}
    />
  </div>
);

const Badge = ({ children, color = 'zinc' }: { children: React.ReactNode, color?: string }) => {
  const colors: Record<string, string> = {
    red: 'bg-red-100 text-red-700 border-red-200',
    emerald: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    blue: 'bg-blue-100 text-blue-700 border-blue-200',
    zinc: 'bg-zinc-100 text-zinc-700 border-zinc-200',
    orange: 'bg-orange-100 text-orange-700 border-orange-200',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${colors[color]}`}>
      {children}
    </span>
  );
};

// --- Views ---

export default function App() {
  const { data, addProperty, updateOrder, updateApplication, updateQualityCheck, updateSolarBattery, deleteProperty, getAlerts } = useStore();
  const [view, setView] = useState<'list' | 'detail' | 'add'>('list');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [subView, setSubView] = useState<'dashboard' | 'orders' | 'apps' | 'quality' | 'solar'>('dashboard');
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);

  const selectedProperty = useMemo(() => 
    data.properties.find(p => p.id === selectedPropertyId), 
    [data.properties, selectedPropertyId]
  );

  const handlePropertyClick = (id: string) => {
    setSelectedPropertyId(id);
    setView('detail');
    setSubView('dashboard');
  };

  const handleBack = () => {
    if (selectedStepId) {
      setSelectedStepId(null);
    } else if (subView !== 'dashboard') {
      setSubView('dashboard');
    } else {
      setView('list');
      setSelectedPropertyId(null);
    }
  };

  // --- Sub-Views ---

  const PropertyListView = () => (
    <div className="p-4 space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">物件一覧</h1>
        <button 
          onClick={() => setView('add')}
          className="bg-zinc-900 text-white p-2 rounded-full shadow-lg active:scale-95 transition-transform"
        >
          <Plus size={24} />
        </button>
      </div>
      
      {data.properties.length === 0 ? (
        <div className="text-center py-20 text-zinc-400">
          <Home size={48} className="mx-auto mb-4 opacity-20" />
          <p>物件が登録されていません</p>
        </div>
      ) : (
        data.properties.map(p => {
          const alerts = getAlerts(p.id);
          return (
            <motion.div 
              key={p.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => handlePropertyClick(p.id)}
              className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm active:bg-zinc-50 transition-colors"
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-lg text-zinc-900">{p.name}</h3>
                  <p className="text-xs text-zinc-500 flex items-center gap-1">
                    <MapPin size={12} /> {p.address}
                  </p>
                </div>
                {alerts > 0 && (
                  <Badge color="red">
                    <AlertCircle size={10} className="inline mr-1" />
                    {alerts}
                  </Badge>
                )}
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-[10px] font-bold text-zinc-400 mb-1 uppercase tracking-wider">
                  <span>進捗</span>
                  <span>{p.progress}%</span>
                </div>
                <ProgressBar progress={p.progress} />
              </div>
            </motion.div>
          );
        })
      )}
    </div>
  );

  const AddPropertyView = () => {
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [salesRep, setSalesRep] = useState('');
    const [interiorCoordinator, setInteriorCoordinator] = useState('');
    const [supervisor, setSupervisor] = useState('');
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [framingDate, setFramingDate] = useState('');
    const [hasSolar, setHasSolar] = useState(false);
    const [hasBattery, setHasBattery] = useState(false);
    const [hasAllowableStress, setHasAllowableStress] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!name || !framingDate) return;
      addProperty({
        name,
        address,
        startDate,
        framingDate,
        status: 'planning',
        staff: {
          salesRep,
          interiorCoordinator,
          supervisor
        },
        flags: {
          hasAllowableStress,
          insulationType: 'spray',
          airtightTest: true,
          sashType: 'resin',
          regionType: 'nonFire',
          hasSolar,
          hasBattery
        }
      });
      setView('list');
    };

    return (
      <div className="p-4">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => setView('list')} className="p-2 -ml-2"><ArrowLeft /></button>
          <h1 className="text-xl font-bold">新規物件登録</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase">物件名</label>
            <input 
              type="text" value={name} onChange={e => setName(e.target.value)}
              className="w-full p-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-zinc-900 outline-none"
              placeholder="例：〇〇様邸" required
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase">住所</label>
            <input 
              type="text" value={address} onChange={e => setAddress(e.target.value)}
              className="w-full p-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-zinc-900 outline-none"
              placeholder="市区町村まで"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 pt-2">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase">担当営業</label>
              <input 
                type="text" value={salesRep} onChange={e => setSalesRep(e.target.value)}
                className="w-full p-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-zinc-900 outline-none"
                placeholder="氏名"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase">担当IC</label>
              <input 
                type="text" value={interiorCoordinator} onChange={e => setInteriorCoordinator(e.target.value)}
                className="w-full p-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-zinc-900 outline-none"
                placeholder="氏名"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase">担当監督</label>
              <input 
                type="text" value={supervisor} onChange={e => setSupervisor(e.target.value)}
                className="w-full p-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-zinc-900 outline-none"
                placeholder="氏名"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase">着工予定日</label>
              <input 
                type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
                className="w-full p-3 rounded-xl border border-zinc-200 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase">上棟予定日</label>
              <input 
                type="date" value={framingDate} onChange={e => setFramingDate(e.target.value)}
                className="w-full p-3 rounded-xl border border-zinc-200 outline-none" required
              />
            </div>
          </div>
          
          <div className="space-y-4 pt-4 border-t border-zinc-100">
            <h3 className="text-xs font-bold text-zinc-400 uppercase">オプション設定</h3>
            <label className="flex items-center justify-between p-3 bg-zinc-50 rounded-xl">
              <span className="text-sm font-medium">許容応力度計算あり</span>
              <input type="checkbox" checked={hasAllowableStress} onChange={e => setHasAllowableStress(e.target.checked)} className="w-5 h-5 accent-zinc-900" />
            </label>
            <label className="flex items-center justify-between p-3 bg-zinc-50 rounded-xl">
              <span className="text-sm font-medium">太陽光(PV)あり</span>
              <input type="checkbox" checked={hasSolar} onChange={e => setHasSolar(e.target.checked)} className="w-5 h-5 accent-zinc-900" />
            </label>
            <label className="flex items-center justify-between p-3 bg-zinc-50 rounded-xl">
              <span className="text-sm font-medium">蓄電池あり</span>
              <input type="checkbox" checked={hasBattery} onChange={e => setHasBattery(e.target.checked)} className="w-5 h-5 accent-zinc-900" />
            </label>
          </div>

          <button type="submit" className="w-full bg-zinc-900 text-white py-4 rounded-2xl font-bold shadow-lg active:scale-[0.98] transition-all">
            物件を作成する
          </button>
        </form>
      </div>
    );
  };

  const PropertyDashboard = () => {
    if (!selectedProperty) return null;
    const alerts = getAlerts(selectedProperty.id);

    const menuItems = [
      { id: 'orders', label: '発注管理', icon: Package, color: 'blue' },
      { id: 'apps', label: '申請管理', icon: FileText, color: 'orange' },
      { id: 'quality', label: '品質チェック', icon: ClipboardCheck, color: 'emerald' },
      { id: 'solar', label: '太陽光・蓄電池', icon: Sun, color: 'yellow', hidden: !selectedProperty.flags.hasSolar && !selectedProperty.flags.hasBattery },
    ];

    return (
      <div className="p-4 space-y-6">
        <div className="bg-zinc-900 text-white p-6 rounded-3xl shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-2xl font-bold mb-1">{selectedProperty.name}</h2>
            <p className="text-zinc-400 text-xs mb-4">{selectedProperty.address}</p>
            <div className="flex gap-2 mb-6">
              <Badge color="zinc">木造在来</Badge>
              <Badge color="zinc">長期優良</Badge>
              {selectedProperty.flags.hasAllowableStress && <Badge color="blue">許容応力度</Badge>}
            </div>

            <div className="grid grid-cols-3 gap-2 mb-6 bg-white/5 p-3 rounded-2xl border border-white/10">
              <div className="text-center">
                <p className="text-[8px] font-bold text-zinc-500 uppercase">営業</p>
                <p className="text-[10px] font-bold truncate">{selectedProperty.staff.salesRep || '未設定'}</p>
              </div>
              <div className="text-center border-x border-white/10">
                <p className="text-[8px] font-bold text-zinc-500 uppercase">IC</p>
                <p className="text-[10px] font-bold truncate">{selectedProperty.staff.interiorCoordinator || '未設定'}</p>
              </div>
              <div className="text-center">
                <p className="text-[8px] font-bold text-zinc-500 uppercase">監督</p>
                <p className="text-[10px] font-bold truncate">{selectedProperty.staff.supervisor || '未設定'}</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest opacity-60">
                <span>全体進捗</span>
                <span>{selectedProperty.progress}%</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-1.5">
                <div className="bg-emerald-400 h-1.5 rounded-full" style={{ width: `${selectedProperty.progress}%` }} />
              </div>
            </div>
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-10">
            <Home size={120} />
          </div>
        </div>

        {alerts > 0 && (
          <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3">
            <div className="bg-red-500 p-2 rounded-full text-white">
              <AlertCircle size={20} />
            </div>
            <div>
              <p className="text-red-800 font-bold text-sm">要対応アラート: {alerts}件</p>
              <p className="text-red-600 text-xs">期限超過または未回答の項目があります</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          {menuItems.filter(m => !m.hidden).map(item => (
            <button
              key={item.id}
              onClick={() => setSubView(item.id as any)}
              className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm flex flex-col items-center gap-3 active:scale-95 transition-all"
            >
              <div className={`p-3 rounded-2xl bg-${item.color}-50 text-${item.color}-600`}>
                <item.icon size={28} />
              </div>
              <span className="font-bold text-zinc-900 text-sm">{item.label}</span>
            </button>
          ))}
        </div>

        <button 
          onClick={() => {
            if(confirm('物件を削除しますか？')) {
              deleteProperty(selectedProperty.id);
              setView('list');
            }
          }}
          className="w-full py-4 text-red-500 text-xs font-bold flex items-center justify-center gap-2 opacity-50 hover:opacity-100 transition-opacity"
        >
          <Trash2 size={14} /> 物件データを削除
        </button>
      </div>
    );
  };

  const OrderManagementView = () => {
    const propertyOrders = data.orders.filter(o => o.propertyId === selectedPropertyId);
    const categories = Array.from(new Set(propertyOrders.map(o => o.category))).sort();
    const [activeCategory, setActiveCategory] = useState(categories[0]);

    return (
      <div className="flex flex-col h-full">
        <div className="p-4 border-b border-zinc-100 bg-white sticky top-0 z-20">
          <div className="flex items-center gap-4 mb-4">
            <button onClick={handleBack} className="p-2 -ml-2"><ArrowLeft /></button>
            <h1 className="text-xl font-bold">発注管理</h1>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                  activeCategory === cat ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-500'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 space-y-4 flex-1 overflow-y-auto">
          {propertyOrders.filter(o => o.category === activeCategory).map(order => {
            const isLate = order.deadlineDate < new Date().toISOString().split('T')[0] && !order.orderDate;
            return (
              <div key={order.id} className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-zinc-900">{order.name}</h4>
                    <p className={`text-[10px] font-bold uppercase ${isLate ? 'text-red-500' : 'text-zinc-400'}`}>
                      期限: {order.deadlineDate}
                    </p>
                  </div>
                  {order.isDeliveryAnswered ? (
                    <Badge color="emerald">回答済</Badge>
                  ) : isLate ? (
                    <Badge color="red">期限超過</Badge>
                  ) : (
                    <Badge color="zinc">未回答</Badge>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center gap-2 p-2 bg-zinc-50 rounded-lg">
                    <input 
                      type="checkbox" checked={order.isSpecificationFixed} 
                      onChange={e => updateOrder(order.id, { isSpecificationFixed: e.target.checked })}
                      className="w-4 h-4 accent-zinc-900"
                    />
                    <span className="text-[10px] font-bold">仕様確定</span>
                  </label>
                  <div className="p-2 bg-zinc-50 rounded-lg">
                    <span className="text-[8px] block text-zinc-400 font-bold uppercase">発注日</span>
                    <input 
                      type="date" value={order.orderDate || ''} 
                      onChange={e => updateOrder(order.id, { orderDate: e.target.value })}
                      className="bg-transparent text-[10px] font-bold w-full outline-none"
                    />
                  </div>
                  <div className="p-2 bg-zinc-50 rounded-lg">
                    <span className="text-[8px] block text-zinc-400 font-bold uppercase">納期回答</span>
                    <input 
                      type="date" value={order.deliveryAnswerDate || ''} 
                      onChange={e => updateOrder(order.id, { deliveryAnswerDate: e.target.value, isDeliveryAnswered: !!e.target.value })}
                      className="bg-transparent text-[10px] font-bold w-full outline-none"
                    />
                  </div>
                  <div className="p-2 bg-zinc-50 rounded-lg">
                    <span className="text-[8px] block text-zinc-400 font-bold uppercase">搬入/施工日</span>
                    <input 
                      type="date" value={order.arrivalDate || ''} 
                      onChange={e => updateOrder(order.id, { arrivalDate: e.target.value })}
                      className="bg-transparent text-[10px] font-bold w-full outline-none"
                    />
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button className="flex-1 py-2 bg-zinc-100 rounded-lg text-[10px] font-bold flex items-center justify-center gap-2">
                    <Camera size={12} /> 証跡添付
                  </button>
                  <button 
                    onClick={() => updateOrder(order.id, { isConfirmed: !order.isConfirmed })}
                    className={`flex-1 py-2 rounded-lg text-[10px] font-bold flex items-center justify-center gap-2 ${
                      order.isConfirmed ? 'bg-emerald-500 text-white' : 'bg-zinc-900 text-white'
                    }`}
                  >
                    {order.isConfirmed ? <CheckCircle2 size={12} /> : '予約確定'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const ApplicationView = () => {
    const app = data.applications.find(a => a.propertyId === selectedPropertyId);
    if (!app) return null;

    const checkItems = [
      { key: 'planFinal', label: '平面最終' },
      { key: 'windowFinal', label: '窓(サイズ/品番)最終' },
      { key: 'envelopeFinal', label: '外皮仕様最終' },
      { key: 'stairsFinal', label: '階段位置最終' },
      { key: 'voidFinal', label: '吹抜範囲最終' },
      { key: 'equipmentFinal', label: '住設型番最終' },
      { key: 'energyMatch', label: 'UA/一次エネ試算一致' },
      { key: 'structureTypeFixed', label: '構造区分確定' },
    ];

    const isLocked = Object.values(app.checks).some(v => !v);

    return (
      <div className="p-4 space-y-6">
        <div className="flex items-center gap-4">
          <button onClick={handleBack} className="p-2 -ml-2"><ArrowLeft /></button>
          <h1 className="text-xl font-bold">申請管理</h1>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-zinc-200 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-zinc-400 uppercase">現在のステータス</span>
            <select 
              value={app.status} 
              onChange={e => updateApplication(app.id, { status: e.target.value as any })}
              className="text-xs font-bold bg-zinc-100 p-2 rounded-lg outline-none"
            >
              <option value="preparing">準備中</option>
              <option value="outsourcing">外注中</option>
              <option value="internal_check">内部チェック</option>
              <option value="submitted">提出済</option>
              <option value="pending">許可待ち</option>
              <option value="approved">許可取得</option>
            </select>
          </div>
          
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-50">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-zinc-400 uppercase">設計凍結日</span>
              <p className="font-bold text-sm">{app.designFreezeDate}</p>
            </div>
            <div className="space-y-1 text-right">
              <span className="text-[10px] font-bold text-zinc-400 uppercase">修正回数</span>
              <p className={`font-bold text-sm ${app.correctionCount >= 3 ? 'text-red-500' : ''}`}>{app.correctionCount}回</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-bold text-zinc-500 uppercase px-1">外注依頼ロック条件 (凍結チェック)</h3>
          <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
            {checkItems.map(item => (
              <label key={item.key} className="flex items-center justify-between p-4 border-b border-zinc-50 last:border-0 active:bg-zinc-50">
                <span className="text-sm font-medium text-zinc-700">{item.label}</span>
                <input 
                  type="checkbox" 
                  checked={(app.checks as any)[item.key]} 
                  onChange={e => updateApplication(app.id, { checks: { ...app.checks, [item.key]: e.target.checked } })}
                  className="w-5 h-5 accent-emerald-500"
                />
              </label>
            ))}
          </div>
        </div>

        <button 
          disabled={isLocked}
          className={`w-full py-4 rounded-2xl font-bold shadow-lg flex items-center justify-center gap-2 transition-all ${
            isLocked ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed' : 'bg-zinc-900 text-white active:scale-95'
          }`}
        >
          {isLocked ? <Lock size={18} /> : null}
          外注依頼を完了する
        </button>
      </div>
    );
  };

  const QualityCheckView = () => {
    if (selectedStepId) {
      const step = QUALITY_CHECK_STEPS.find(s => s.id === selectedStepId);
      if (!step) return null;

      const results = data.qualityChecks.filter(q => q.propertyId === selectedPropertyId && q.stepId === selectedStepId);
      
      // Locking Logic
      const isProcessLocked = useMemo(() => {
        // 1. Check mandatory items in current step
        const missingMandatory = step.items.some(item => {
          const res = results.find(r => r.itemId === item.id);
          if (item.requiredPhoto && !res?.photoUrl) return true;
          if (item.requiredNumber && (res?.value === null || res?.value === undefined)) return true;
          if (!res?.isChecked) return true;
          return false;
        });
        if (missingMandatory) return true;

        // 2. Check orders related to this stage (Simplified: check all orders for delivery answer)
        const propertyOrders = data.orders.filter(o => o.propertyId === selectedPropertyId);
        if (propertyOrders.some(o => o.orderDate && !o.isDeliveryAnswered)) return true;

        // 3. Specific cross-step locks
        if (step.id === 'finish' || step.id === 'handover') {
          // Check Airtightness
          const airtightStep = QUALITY_CHECK_STEPS.find(s => s.id === 'airtight');
          const airtightResults = data.qualityChecks.filter(q => q.propertyId === selectedPropertyId && q.stepId === 'airtight');
          const cValue = airtightResults.find(r => r.itemId === 'a4');
          if (!cValue?.isChecked || cValue.value === null) return true;
        }

        if (step.id === 'handover') {
          // Check Solar/Battery
          const sbChecks = data.solarBatteryChecks.filter(c => c.propertyId === selectedPropertyId);
          for (const check of sbChecks) {
            if (!check.connection.approveDate) return true;
            if (!check.trial.isGenerationConfirmed) return true;
            if (check.type === 'battery' && !check.trial.isEmergencySwitchConfirmed) return true;
          }
        }

        return false;
      }, [step, results, data.orders, data.solarBatteryChecks, selectedPropertyId]);

      return (
        <div className="flex flex-col h-full">
          <div className="p-4 border-b border-zinc-100 bg-white sticky top-0 z-20">
            <div className="flex items-center gap-4">
              <button onClick={() => setSelectedStepId(null)} className="p-2 -ml-2"><ArrowLeft /></button>
              <h1 className="text-xl font-bold">{step.name}チェック</h1>
            </div>
          </div>

          <div className="p-4 space-y-4 flex-1 overflow-y-auto">
            {isProcessLocked && (
              <div className="bg-amber-50 border border-amber-100 p-3 rounded-xl flex items-start gap-2 mb-2">
                <Lock size={14} className="text-amber-600 mt-0.5" />
                <p className="text-[10px] text-amber-700 font-medium">
                  必須項目（写真・数値・チェック）の入力、または前工程・発注回答の完了が必要です。
                </p>
              </div>
            )}
            {step.items.map(item => {
              const result = results.find(r => r.itemId === item.id);
              return (
                <div key={item.id} className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm space-y-4">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-zinc-900 flex-1">{item.text}</h4>
                    <div className="flex gap-1">
                      {item.requiredPhoto && <Badge color="orange">写真必須</Badge>}
                      {item.requiredNumber && <Badge color="blue">数値必須</Badge>}
                    </div>
                  </div>

                  <div className="flex gap-4 items-center">
                    <button 
                      onClick={() => updateQualityCheck(selectedPropertyId!, step.id, item.id, { isChecked: !result?.isChecked })}
                      className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                        result?.isChecked ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' : 'bg-zinc-100 text-zinc-400'
                      }`}
                    >
                      <CheckCircle2 size={24} />
                    </button>

                    <div className="flex-1 space-y-2">
                      {item.requiredNumber && (
                        <div className="flex items-center gap-2 bg-zinc-50 p-2 rounded-lg">
                          <input 
                            type="number" 
                            placeholder="数値を入力"
                            value={result?.value ?? ''}
                            onChange={e => updateQualityCheck(selectedPropertyId!, step.id, item.id, { value: e.target.value === '' ? null : parseFloat(e.target.value) })}
                            className="bg-transparent text-sm font-bold w-full outline-none"
                          />
                          <span className="text-[10px] font-bold text-zinc-400">{item.unit}</span>
                        </div>
                      )}
                      <button 
                        onClick={() => {
                          // Simulate photo capture
                          const dummyUrl = `https://picsum.photos/seed/${item.id}/400/300`;
                          updateQualityCheck(selectedPropertyId!, step.id, item.id, { photoUrl: dummyUrl });
                        }}
                        className={`w-full py-2 rounded-lg text-[10px] font-bold flex items-center justify-center gap-2 ${
                          result?.photoUrl ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-zinc-50 text-zinc-500 border border-zinc-100'
                        }`}
                      >
                        <Camera size={14} /> {result?.photoUrl ? '写真撮影済' : '写真を撮影'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-4 border-t border-zinc-100 bg-white">
            <button 
              disabled={isProcessLocked}
              className={`w-full py-4 rounded-2xl font-bold shadow-lg flex items-center justify-center gap-2 transition-all ${
                isProcessLocked ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed' : 'bg-zinc-900 text-white active:scale-95'
              }`}
            >
              {isProcessLocked && <Lock size={18} />}
              この工程を完了する
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={handleBack} className="p-2 -ml-2"><ArrowLeft /></button>
          <h1 className="text-xl font-bold">品質チェック</h1>
        </div>
        
        <div className="grid grid-cols-1 gap-3">
          {QUALITY_CHECK_STEPS.map((step, idx) => {
            const stepResults = data.qualityChecks.filter(q => q.propertyId === selectedPropertyId && q.stepId === step.id);
            const completedCount = stepResults.filter(r => r.isChecked).length;
            const totalCount = step.items.length;
            const isCompleted = completedCount === totalCount && totalCount > 0;

            return (
              <button
                key={step.id}
                onClick={() => setSelectedStepId(step.id)}
                className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm flex items-center justify-between active:bg-zinc-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    isCompleted ? 'bg-emerald-100 text-emerald-600' : 'bg-zinc-100 text-zinc-400'
                  }`}>
                    {isCompleted ? <CheckCircle2 size={24} /> : <span className="font-bold">{idx + 1}</span>}
                  </div>
                  <div className="text-left">
                    <h4 className="font-bold text-zinc-900">{step.name}</h4>
                    <p className="text-[10px] font-bold text-zinc-400 uppercase">
                      進捗: {completedCount}/{totalCount} 項目
                    </p>
                  </div>
                </div>
                <ChevronRight size={20} className="text-zinc-300" />
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const SolarBatteryView = () => {
    const checks = data.solarBatteryChecks.filter(c => c.propertyId === selectedPropertyId);
    const [activeTab, setActiveTab] = useState<'solar' | 'battery'>(checks[0]?.type || 'solar');
    const check = checks.find(c => c.type === activeTab);

    if (!check) return (
      <div className="p-10 text-center text-zinc-400">
        <Sun size={48} className="mx-auto mb-4 opacity-20" />
        <p>対象外の物件です</p>
        <button onClick={handleBack} className="mt-4 text-zinc-900 font-bold">戻る</button>
      </div>
    );

    return (
      <div className="flex flex-col h-full">
        <div className="p-4 border-b border-zinc-100 bg-white">
          <div className="flex items-center gap-4 mb-4">
            <button onClick={handleBack} className="p-2 -ml-2"><ArrowLeft /></button>
            <h1 className="text-xl font-bold">太陽光・蓄電池</h1>
          </div>
          <div className="flex gap-2">
            {checks.map(c => (
              <button
                key={c.type}
                onClick={() => setActiveTab(c.type)}
                className={`flex-1 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                  activeTab === c.type ? 'bg-zinc-900 text-white shadow-lg' : 'bg-zinc-100 text-zinc-400'
                }`}
              >
                {c.type === 'solar' ? <Sun size={16} /> : <Battery size={16} />}
                {c.type === 'solar' ? '太陽光(PV)' : '蓄電池'}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 space-y-6 flex-1 overflow-y-auto">
          <section className="space-y-3">
            <h3 className="text-xs font-bold text-zinc-400 uppercase">設計・申請</h3>
            <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400">容量 (kW/kWh)</span>
                  <input 
                    type="text" value={check.design.capacity} 
                    onChange={e => updateSolarBattery(check.id, { design: { ...check.design, capacity: e.target.value } })}
                    className="w-full text-sm font-bold outline-none border-b border-zinc-100 pb-1"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400">枚数/台数</span>
                  <input 
                    type="text" value={check.design.count} 
                    onChange={e => updateSolarBattery(check.id, { design: { ...check.design, count: e.target.value } })}
                    className="w-full text-sm font-bold outline-none border-b border-zinc-100 pb-1"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-zinc-400">連系申請日</span>
                <input 
                  type="date" value={check.connection.submitDate || ''} 
                  onChange={e => updateSolarBattery(check.id, { connection: { ...check.connection, submitDate: e.target.value } })}
                  className="w-full text-sm font-bold outline-none"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-zinc-400">連系承認日 (引渡しロック条件)</span>
                <input 
                  type="date" value={check.connection.approveDate || ''} 
                  onChange={e => updateSolarBattery(check.id, { connection: { ...check.connection, approveDate: e.target.value } })}
                  className="w-full text-sm font-bold outline-none"
                />
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-xs font-bold text-zinc-400 uppercase">施工・試運転</h3>
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
              {[
                { label: '架台/本体固定', key: 'isFixed', group: 'construction' },
                { label: '貫通部防水処理', key: 'isWaterproofed', group: 'construction' },
                { label: '発電/モニター確認', key: 'isGenerationConfirmed', group: 'trial' },
                { label: '非常用切替確認', key: 'isEmergencySwitchConfirmed', group: 'trial' },
              ].map(item => (
                <label key={item.key} className="flex items-center justify-between p-4 border-b border-zinc-50 last:border-0 active:bg-zinc-50">
                  <span className="text-sm font-medium">{item.label}</span>
                  <input 
                    type="checkbox" 
                    checked={(check as any)[item.group][item.key]} 
                    onChange={e => updateSolarBattery(check.id, { [item.group]: { ...(check as any)[item.group], [item.key]: e.target.checked } })}
                    className="w-5 h-5 accent-emerald-500"
                  />
                </label>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans selection:bg-zinc-200">
      <div className="max-w-md mx-auto bg-white min-h-screen shadow-2xl relative flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={view + (selectedPropertyId || '') + subView + (selectedStepId || '')}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="flex-1"
          >
            {view === 'list' && <PropertyListView />}
            {view === 'add' && <AddPropertyView />}
            {view === 'detail' && (
              <>
                {subView === 'dashboard' && <PropertyDashboard />}
                {subView === 'orders' && <OrderManagementView />}
                {subView === 'apps' && <ApplicationView />}
                {subView === 'quality' && <QualityCheckView />}
                {subView === 'solar' && <SolarBatteryView />}
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Navigation for detail view */}
        {view === 'detail' && subView !== 'dashboard' && !selectedStepId && (
          <div className="bg-white border-t border-zinc-100 p-2 flex justify-around items-center sticky bottom-0 z-30">
            {[
              { id: 'dashboard', icon: LayoutGrid, label: 'トップ' },
              { id: 'orders', icon: Package, label: '発注' },
              { id: 'quality', icon: ClipboardCheck, label: '品質' },
              { id: 'solar', icon: Sun, label: 'PV/蓄電', hidden: !selectedProperty?.flags.hasSolar && !selectedProperty?.flags.hasBattery },
            ].filter(m => !m.hidden).map(item => (
              <button
                key={item.id}
                onClick={() => setSubView(item.id as any)}
                className={`flex flex-col items-center p-2 rounded-xl min-w-[64px] transition-colors ${
                  subView === item.id ? 'text-zinc-900' : 'text-zinc-400'
                }`}
              >
                <item.icon size={20} />
                <span className="text-[8px] font-bold mt-1 uppercase tracking-tighter">{item.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
