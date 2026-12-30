import React from 'react';
import {
  Activity,
  Armchair,
  Award,
  BedDouble,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  Car,
  Cog,
  Compass,
  Cpu,
  Disc,
  Droplets,
  Factory,
  FlaskConical,
  GraduationCap,
  HardHat,
  HeartPulse,
  Landmark,
  Laptop,
  Layers,
  LayoutGrid,
  Megaphone,
  Package,
  Palette,
  Pill,
  Printer,
  School,
  Scissors,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Siren,
  Sprout,
  Stethoscope,
  Store,
  TrendingUp,
  Truck,
  Tv,
  Users,
  Utensils,
  Wrench,
  Zap
} from 'lucide-react';

const ICON_MAP = {
  Activity: { Icon: Activity, color: '#004AAD', bg: '#EAF2FF' },
  Armchair: { Icon: Armchair, color: '#B45309', bg: '#FEF8E7' },
  Award: { Icon: Award, color: '#B45309', bg: '#FEF8E7' },
  BedDouble: { Icon: BedDouble, color: '#004AAD', bg: '#EAF2FF' },
  BookOpen: { Icon: BookOpen, color: '#002C6D', bg: '#EAF2FF' },
  Briefcase: { Icon: Briefcase, color: '#004AAD', bg: '#EAF2FF' },
  Building2: { Icon: Building2, color: '#004AAD', bg: '#EAF2FF' },
  Calendar: { Icon: Calendar, color: '#B45309', bg: '#FEF8E7' },
  Car: { Icon: Car, color: '#004AAD', bg: '#EAF2FF' },
  Cog: { Icon: Cog, color: '#004AAD', bg: '#EAF2FF' },
  Cpu: { Icon: Cpu, color: '#004AAD', bg: '#EAF2FF' },
  Disc: { Icon: Disc, color: '#002C6D', bg: '#EAF2FF' },
  Droplets: { Icon: Droplets, color: '#004AAD', bg: '#EAF2FF' },
  Factory: { Icon: Factory, color: '#004AAD', bg: '#EAF2FF' },
  FlaskConical: { Icon: FlaskConical, color: '#002C6D', bg: '#EAF2FF' },
  GraduationCap: { Icon: GraduationCap, color: '#004AAD', bg: '#EAF2FF' },
  HardHat: { Icon: HardHat, color: '#B45309', bg: '#FEF8E7' },
  HeartPulse: { Icon: HeartPulse, color: '#E31E24', bg: '#FEECEF' },
  Landmark: { Icon: Landmark, color: '#002C6D', bg: '#EAF2FF' },
  Laptop: { Icon: Laptop, color: '#004AAD', bg: '#EAF2FF' },
  Layers: { Icon: Layers, color: '#002C6D', bg: '#EAF2FF' },
  LayoutGrid: { Icon: LayoutGrid, color: '#004AAD', bg: '#EAF2FF' },
  Megaphone: { Icon: Megaphone, color: '#B45309', bg: '#FEF8E7' },
  Package: { Icon: Package, color: '#004AAD', bg: '#EAF2FF' },
  Palette: { Icon: Palette, color: '#B45309', bg: '#FEF8E7' },
  Pill: { Icon: Pill, color: '#004AAD', bg: '#EAF2FF' },
  Printer: { Icon: Printer, color: '#002C6D', bg: '#EAF2FF' },
  School: { Icon: School, color: '#004AAD', bg: '#EAF2FF' },
  Scissors: { Icon: Scissors, color: '#002C6D', bg: '#EAF2FF' },
  ShieldCheck: { Icon: ShieldCheck, color: '#004AAD', bg: '#EAF2FF' },
  Shirt: { Icon: Shirt, color: '#004AAD', bg: '#EAF2FF' },
  ShoppingBag: { Icon: ShoppingBag, color: '#B45309', bg: '#FEF8E7' },
  Siren: { Icon: Siren, color: '#E31E24', bg: '#FEECEF' },
  Sprout: { Icon: Sprout, color: '#004AAD', bg: '#EAF2FF' },
  Sparkles: { Icon: Compass, color: '#B45309', bg: '#FEF8E7' },
  Compass: { Icon: Compass, color: '#002C6D', bg: '#EAF2FF' },
  Stethoscope: { Icon: Stethoscope, color: '#004AAD', bg: '#EAF2FF' },
  Store: { Icon: Store, color: '#B45309', bg: '#FEF8E7' },
  TrendingUp: { Icon: TrendingUp, color: '#004AAD', bg: '#EAF2FF' },
  Truck: { Icon: Truck, color: '#004AAD', bg: '#EAF2FF' },
  Tv: { Icon: Tv, color: '#002C6D', bg: '#EAF2FF' },
  Users: { Icon: Users, color: '#004AAD', bg: '#EAF2FF' },
  Utensils: { Icon: Utensils, color: '#B45309', bg: '#FEF8E7' },
  Wrench: { Icon: Wrench, color: '#004AAD', bg: '#EAF2FF' },
  Zap: { Icon: Zap, color: '#004AAD', bg: '#EAF2FF' }
};

export function resolveCategoryIconName(categoryName = '', explicitIconName = '') {
  const cleanExplicit = String(explicitIconName || '').trim();
  if (cleanExplicit && cleanExplicit !== 'Building2' && ICON_MAP[cleanExplicit]) {
    return cleanExplicit;
  }

  const low = String(categoryName || '').trim().toLowerCase();
  if (!low) return cleanExplicit && ICON_MAP[cleanExplicit] ? cleanExplicit : 'Building2';

  if (low.includes('trading') || low.includes('distribution') || low.includes('wholesal')) return 'TrendingUp';
  if (low.includes('machiner') || low.includes('engineering') || low.includes('industrial') || low.includes('foundry')) return 'Cog';
  if (low.includes('yarn') || low.includes('spinning')) return 'Disc';
  if (low.includes('garments materials') || low.includes('tailor')) return 'Scissors';
  if (low.includes('textile') || low.includes('garment') || low.includes('knitwear') || low.includes('apparel')) return 'Shirt';
  if (low.includes('cloth store') || low.includes('showroom') || low.includes('retail')) return 'Store';
  if (low.includes('electrical') || low.includes('electronic') || low.includes('power')) return 'Zap';
  if (low.includes('computer') || low.includes('software') || /\bit\b/.test(low)) return 'Laptop';
  if (low.includes('packag') || low.includes('building material') || low.includes('cement')) return 'Package';
  if (low.includes('construction')) return 'HardHat';
  if (low.includes('office') || low.includes('professional')) return 'Briefcase';
  if (low.includes('jewel')) return 'Award';
  if (low.includes('event') || low.includes('entertain')) return 'Calendar';
  if (low.includes('architect') || low.includes('interior')) return 'Compass';
  if (low.includes('hospital') || low.includes('health') || low.includes('medical') || low.includes('clinical') || low.includes('doctor')) return 'HeartPulse';
  if (low.includes('travel') || low.includes('tourism') || low.includes('lodging') || low.includes('hotel')) return 'BedDouble';
  if (low.includes('food') || low.includes('beverage') || low.includes('eatable') || low.includes('edible') || low.includes('bakery') || low.includes('restaurant')) return 'Utensils';
  if (low.includes('furniture')) return 'Armchair';
  if (low.includes('auto')) return 'Car';
  if (low.includes('education') || low.includes('college') || low.includes('school') || low.includes('coaching') || low.includes('training')) return 'GraduationCap';
  if (low.includes('water') || low.includes('cleaning') || low.includes('environmental')) return 'Droplets';
  if (low.includes('agri') || low.includes('farm')) return 'Sprout';
  if (low.includes('security') || low.includes('safety')) return 'ShieldCheck';
  if (low.includes('transport') || low.includes('logistic')) return 'Truck';
  if (low.includes('media') || low.includes('print')) return 'Printer';
  if (low.includes('advertis')) return 'Megaphone';
  if (low.includes('bank') || low.includes('loan') || low.includes('insurance')) return 'Landmark';
  if (low.includes('home appliance')) return 'Tv';
  if (low.includes('general')) return 'Store';

  return cleanExplicit && ICON_MAP[cleanExplicit] ? cleanExplicit : 'Factory';
}

export function CategoryIcon({ name, categoryName = '', size = 24, className = '', withTile = false }) {
  const resolvedName = resolveCategoryIconName(categoryName, name);
  const entry = ICON_MAP[resolvedName] || ICON_MAP.Building2;
  const IconComp = entry.Icon;

  if (withTile) {
    return (
      <span
        className={className}
        style={{
          width: 48,
          height: 48,
          borderRadius: 12,
          backgroundColor: entry.bg,
          color: entry.color,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
        aria-hidden="true"
      >
        <IconComp size={size} strokeWidth={2} />
      </span>
    );
  }

  return <IconComp size={size} style={{ color: entry.color }} className={className} strokeWidth={2} aria-hidden="true" />;
}
