import { registerCharacter } from '../../../engine/cast-cinema.js';

// HOST — Ray Review
registerCharacter('HOST', {
  name: 'Ray Review',
  role: 'Dẫn chuyện',
  style: 'editorial_2d',
  skin: '#F3CFB3',
  hair: '#1E2430',
  hstyle: 'modern_undercut',
  jawStyle: 'oval',
  build: 'medium',
  outfit: 'creator_smart_casual',
  robe: '#1E293B',
  trim: '#EAB308',
  glasses: true,
  glassesStyle: 'thick_acetate',
  beard: 'none',
  prop: 'mic',
});

// 1. Jensen Huang — Áo khoác da biker đen + tóc muối tiêu vuốt ngược có lọn + chip GPU
registerCharacter('HUANG_KEYNOTE', {
  name: 'Jensen Huang',
  role: 'CEO NVIDIA',
  style: 'editorial_2d',
  skin: '#EEC7A8',
  hair: '#CBD5E1',
  hairShadow: '#475569',
  hstyle: 'jensen_silver_sweep',
  jawStyle: 'square',
  build: 'broad',
  age: 'senior',
  outfit: 'moto_leather_jacket',
  robe: '#111827',
  trim: '#76B900',
  glasses: true,
  glassesStyle: 'rectangular_rimless',
  beard: 'none',
  prop: 'gpu',
});

// 2. Jensen Huang — Vest đen điều trần Quốc hội
registerCharacter('HUANG_CAPITOL', {
  name: 'Jensen Huang (Điều trần)',
  role: 'CEO NVIDIA',
  style: 'editorial_2d',
  skin: '#ECC3A3',
  hair: '#CBD5E1',
  hairShadow: '#475569',
  hstyle: 'jensen_silver_sweep',
  jawStyle: 'square',
  build: 'medium',
  age: 'senior',
  outfit: 'wall_street_suit',
  robe: '#0F172A',
  trim: '#76B900',
  glasses: true,
  glassesStyle: 'rectangular_rimless',
  beard: 'none',
});

// 3. Colette Kress — CFO NVIDIA
registerCharacter('KRESS_INTERIM', {
  name: 'Colette Kress',
  role: 'CFO NVIDIA',
  style: 'editorial_2d',
  skin: '#F8D8C2',
  hair: '#EAB308',
  hstyle: 'long_wave_female',
  jawStyle: 'oval',
  build: 'slim',
  age: 'middle',
  outfit: 'female_executive_blazer',
  robe: '#F8FAFC',
  trim: '#0F766E',
  glasses: false,
  beard: 'none',
});

// 4. Nghị sĩ Quốc hội Mỹ — hàm vuông, dáng rộng, có râu dê
registerCharacter('POWELL_EXEC', {
  name: 'Nghị sĩ Quốc hội Mỹ',
  role: 'Ủy ban Điều tra',
  style: 'editorial_2d',
  skin: '#F1CCB0',
  hair: '#94A3B8',
  hstyle: 'executive_part',
  jawStyle: 'square',
  build: 'broad',
  age: 'senior',
  outfit: 'wall_street_suit',
  robe: '#1E3A8A',
  trim: '#DC2626',
  glasses: true,
  glassesStyle: 'thick_acetate',
  beard: 'goatee',
});

// 5. Chủ tọa Thượng viện Mỹ — không kính, dáng cao, râu nhẹ
registerCharacter('US_SENATOR_CHAIR', {
  name: 'Chủ tọa Thượng viện',
  role: 'Ủy ban Đối ngoại',
  style: 'editorial_2d',
  skin: '#F4D3BC',
  hair: '#CBD5E1',
  hstyle: 'executive_part',
  jawStyle: 'oval',
  build: 'tall',
  age: 'senior',
  outfit: 'wall_street_suit',
  robe: '#1C1917',
  trim: '#CA8A04',
  glasses: false,
  beard: 'stubble',
});

// 6. Phóng viên điều tra New York Times
registerCharacter('NYT_REPORTER', {
  name: 'Phóng viên NYT',
  role: 'Điều tra Tài chính',
  style: 'editorial_2d',
  skin: '#EFD0B8',
  hair: '#451A03',
  hstyle: 'young_90s_part',
  jawStyle: 'oval',
  build: 'slim',
  outfit: 'press_trench_coat',
  robe: '#B45309',
  trim: '#DC2626',
  glasses: true,
  glassesStyle: 'round_wire',
  beard: 'none',
  prop: 'notebook',
});

// 7. Đầu mối trung gian Singapore
registerCharacter('SG_BROKER', {
  name: 'Môi giới Singapore',
  role: 'Trung gian GPU',
  style: 'editorial_2d',
  skin: '#EBC29E',
  hair: '#18181B',
  hstyle: 'modern_undercut',
  jawStyle: 'oval',
  build: 'short',
  outfit: 'silicon_90s_shirt',
  robe: '#DBEAFE',
  trim: '#2563EB',
  glasses: false,
  beard: 'none',
});

// 8. Trader Phố Wall — không kính, râu nhẹ, dáng thấp chắc
registerCharacter('WALLST_TRADER', {
  name: 'Quỹ đầu tư Phố Wall',
  role: 'Nhà đầu tư',
  style: 'editorial_2d',
  skin: '#F2CCB0',
  hair: '#475569',
  hstyle: 'young_90s_part',
  jawStyle: 'square',
  build: 'short',
  outfit: 'wall_street_suit',
  robe: '#374151',
  trim: '#EF4444',
  glasses: false,
  beard: 'none',
});

// 9. Steve Jobs — kính tròn không gọng + râu ngắn + áo cổ lọ đen
registerCharacter('JOBS_FOUNDER', {
  name: 'Steve Jobs',
  role: 'Đồng sáng lập Apple',
  style: 'editorial_2d',
  skin: '#EFD1B8',
  hair: '#64748B',
  hstyle: 'jobs_receding_beard',
  jawStyle: 'oval',
  build: 'slim',
  age: 'middle',
  outfit: 'turtleneck_minimal',
  robe: '#09090B',
  trim: '#94A3B8',
  glasses: true,
  glassesStyle: 'round_wire',
  beard: 'stubble',
});

// 10. Sam Altman — tóc xoăn nâu, dáng cao gầy, không kính
registerCharacter('ALTMAN_FOUNDER', {
  name: 'Sam Altman',
  role: 'CEO OpenAI',
  style: 'editorial_2d',
  skin: '#F4D3BA',
  hair: '#78350F',
  hstyle: 'silicon_wavy',
  jawStyle: 'oval',
  build: 'tall',
  outfit: 'creator_smart_casual',
  robe: '#475569',
  trim: '#38BDF8',
  glasses: false,
  beard: 'none',
});

// 11. Kỹ sư DeepSeek — hoodie xanh dương sáng
registerCharacter('DEEPSEEK_ENGINEER', {
  name: 'Kỹ sư DeepSeek',
  role: 'Phòng Lab AI',
  style: 'editorial_2d',
  skin: '#F0CCB0',
  hair: '#09090B',
  hstyle: 'young_90s_part',
  jawStyle: 'oval',
  build: 'slim',
  outfit: 'tech_hoodie_bright',
  robe: '#2563EB',
  trim: '#38BDF8',
  glasses: true,
  glassesStyle: 'thick_acetate',
  beard: 'none',
});

// 12. Thành viên HĐQT NVIDIA — tóc bob nâu ngắn + vest xanh rêu
registerCharacter('BOARD_DIRECTOR', {
  name: 'Thành viên HĐQT',
  role: 'Hội đồng Quản trị',
  style: 'editorial_2d',
  skin: '#EEC8AD',
  hair: '#7C2D12',
  hstyle: 'bob_female',
  jawStyle: 'oval',
  build: 'medium',
  age: 'middle',
  outfit: 'female_executive_blazer',
  robe: '#065F46',
  trim: '#A3E635',
  glasses: true,
  glassesStyle: 'round_wire',
  beard: 'none',
});
