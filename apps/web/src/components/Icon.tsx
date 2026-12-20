import {
  Activity, Apple, BarChart3, Beef, CircleDollarSign, BookOpen, Building2, ClipboardCheck, Cpu, Database, Factory, FileText, FlaskConical, Fuel, GitBranch, GraduationCap, HardHat,
  History, Landmark, Layers, LayoutDashboard, Leaf, LifeBuoy, Lock, Map, MessagesSquare, Mountain, Network, Pill, Rocket, Scale, Share2, ShieldAlert,
  ShieldCheck, Ship, Siren, Sparkles, Sprout, Store, TrendingUp, Truck, Route, Waypoints, Wheat, Wind, Circle, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Activity, Apple, BarChart3, Beef, CircleDollarSign, BookOpen, Building2, ClipboardCheck, Cpu, Database, Factory, FileText, FlaskConical, Fuel, GitBranch, GraduationCap, HardHat,
  History, Landmark, Layers, LayoutDashboard, Leaf, LifeBuoy, Lock, Map, MessagesSquare, Mountain, Network, Pill, Rocket, Scale, Share2, ShieldAlert,
  ShieldCheck, Ship, Siren, Sparkles, Sprout, Store, TrendingUp, Truck, Route, Waypoints, Wheat, Wind,
};

export function Icon({ name, size = 16, className }: { name: string; size?: number; className?: string }) {
  const C = ICONS[name] ?? Circle;
  return <C size={size} className={className} aria-hidden />;
}
