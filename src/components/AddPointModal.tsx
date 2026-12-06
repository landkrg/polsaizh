import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { MapPinPlus, X } from 'lucide-react';
import { FRACTION_LIST } from '../data/fractions';
import type { FractionId, PointKind, RecyclingPoint } from '../types/eco';
import { DISTRICT_VIEWPORTS } from '../utils/geoAndSchedule';

interface AddPointModalProps {
  open: boolean;
  onClose: () => void;
  onAddPoint: (point: RecyclingPoint) => void;
}

const DISTRICT_CHOICES = DISTRICT_VIEWPORTS.filter((d) => d.id !== 'Все');

export const AddPointModal: React.FC<AddPointModalProps> = ({ open, onClose, onAddPoint }) => {
  const [title, setTitle] = useState('');
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState('Октябрьский');
  const [kind, setKind] = useState<PointKind>('container');
  const [scheduleText, setScheduleText] = useState('Круглосуточно (24/7)');
  const [description, setDescription] = useState('');
  const [selectedFractions, setSelectedFractions] = useState<FractionId[]>(['plastic', 'paper']);

  if (!open) return null;

  const toggleFraction = (id: FractionId) => {
    setSelectedFractions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !address.trim() || selectedFractions.length === 0) return;

    const districtMeta = DISTRICT_CHOICES.find((d) => d.id === district) ?? DISTRICT_CHOICES[0];
    const jitterLat = (Math.random() - 0.5) * 0.008;
    const jitterLon = (Math.random() - 0.5) * 0.012;

    const newPoint: RecyclingPoint = {
      id: `user-${Date.now()}`,
      title: title.trim(),
      kind,
      address: address.trim().startsWith('г. Ижевск') ? address.trim() : `г. Ижевск, ${address.trim()}`,
      district,
      lat: Number((districtMeta.center[0] + jitterLat).toFixed(6)),
      lon: Number((districtMeta.center[1] + jitterLon).toFixed(6)),
      fractions: selectedFractions,
      description: description.trim() || 'Добавлено пользователем локально в Ижевске.',
      scheduleText: scheduleText.trim() || 'Уточняйте на месте',
      schedule: scheduleText.includes('24/7')
        ? [0, 1, 2, 3, 4, 5, 6].map((dow) => ({ dow, opens: ['00:00'], closes: ['23:59'] }))
        : [0, 1, 2, 3, 4, 5, 6].map((dow) => ({ dow, opens: ['09:00'], closes: ['20:00'] })),
      reward: kind === 'ecodom' ? 'Выплата за сырьё' : 'Раздельный сбор',
      restricted: false,
      source: 'Добавлено пользователем',
      sourceUrl: null,
      phone: null,
      likes: 1,
      isUserAdded: true,
    };

    onAddPoint(newPoint);
    setTitle('');
    setAddress('');
    setDescription('');
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="eco-surface animate-tab-enter max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[26px] p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/12 text-[#147A4F] dark:bg-emerald-400/15 dark:text-emerald-300">
              <MapPinPlus className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#111C17] dark:text-[#ECF2EE]">
                Добавить точку в Ижевске
              </h3>
              <p className="text-xs text-[#6E7F76] dark:text-[#849B8F]">
                Дворовый контейнер, сетка или новый бокс в ТЦ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[#6E7F76] hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#33443B] dark:text-[#B4C4BC]">
              Название пункта *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Напр.: Жёлтая сетка для пластика во дворе"
              className="w-full rounded-xl border border-black/[0.1] bg-[#F7F8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#147A4F] dark:border-white/[0.1] dark:bg-[#0D1511] dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#33443B] dark:text-[#B4C4BC]">
                Улица и дом *
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="ул. Удмуртская, 255"
                className="w-full rounded-xl border border-black/[0.1] bg-[#F7F8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#147A4F] dark:border-white/[0.1] dark:bg-[#0D1511] dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#33443B] dark:text-[#B4C4BC]">
                Район Ижевска
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-black/[0.1] bg-[#F7F8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#147A4F] dark:border-white/[0.1] dark:bg-[#0D1511] dark:text-white"
              >
                {DISTRICT_CHOICES.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#33443B] dark:text-[#B4C4BC]">
                Тип точки
              </label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as PointKind)}
                className="w-full rounded-xl border border-black/[0.1] bg-[#F7F8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#147A4F] dark:border-white/[0.1] dark:bg-[#0D1511] dark:text-white"
              >
                <option value="container">Контейнер / бокс</option>
                <option value="fandomat">Фандомат</option>
                <option value="charity">Благотворительный приём</option>
                <option value="ecodom">Экодом</option>
                <option value="industrial">Приёмная база</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#33443B] dark:text-[#B4C4BC]">
                График работы
              </label>
              <input
                type="text"
                value={scheduleText}
                onChange={(e) => setScheduleText(e.target.value)}
                className="w-full rounded-xl border border-black/[0.1] bg-[#F7F8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#147A4F] dark:border-white/[0.1] dark:bg-[#0D1511] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#33443B] dark:text-[#B4C4BC]">
              Принимаемые фракции *
            </label>
            <div className="flex flex-wrap gap-1.5">
              {FRACTION_LIST.slice(0, 10).map((f) => {
                const active = selectedFractions.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => toggleFraction(f.id)}
                    style={
                      active
                        ? { backgroundColor: f.color, borderColor: f.color, color: '#fff' }
                        : undefined
                    }
                    className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                      active
                        ? 'shadow-xs'
                        : 'border-black/[0.1] text-[#54655C] hover:bg-black/[0.04] dark:border-white/[0.1] dark:text-[#B4C4BC]'
                    }`}
                  >
                    {f.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#33443B] dark:text-[#B4C4BC]">
              Комментарий / ориентир
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Напр.: У 3-го подъезда, принимают чистые бутылки..."
              className="w-full rounded-xl border border-black/[0.1] bg-[#F7F8F5] px-3.5 py-2 text-sm outline-none focus:border-[#147A4F] dark:border-white/[0.1] dark:bg-[#0D1511] dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold text-[#54655C] hover:bg-black/[0.04] dark:text-[#96ACA0]"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-[#147A4F] px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-[#0F6340] dark:bg-emerald-400 dark:text-[#0A0F0D]"
            >
              Добавить
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
