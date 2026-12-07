import {
  Atom,
  BookOpen,
  Brain,
  ChartColumn,
  Compass,
  Dna,
  Dumbbell,
  Feather,
  FlaskConical,
  Globe,
  Landmark,
  Languages,
  MessageSquareText,
  Palette,
  PenLine,
  Shapes,
  Sigma,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  atom: Atom,
  "book-open": BookOpen,
  brain: Brain,
  "chart-column": ChartColumn,
  compass: Compass,
  dna: Dna,
  dumbbell: Dumbbell,
  feather: Feather,
  "flask-conical": FlaskConical,
  globe: Globe,
  landmark: Landmark,
  languages: Languages,
  "message-square-text": MessageSquareText,
  palette: Palette,
  "pen-line": PenLine,
  shapes: Shapes,
  sigma: Sigma,
  users: Users,
  wallet: Wallet,
};

type SubjectIconProps = {
  name: string;
  size?: number;
  className?: string;
};

export function SubjectIcon({ name, size = 20, className }: SubjectIconProps) {
  const Icon = icons[name] ?? BookOpen;
  return <Icon aria-hidden="true" focusable="false" size={size} strokeWidth={1.75} className={className} />;
}
