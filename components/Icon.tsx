import React from 'react';
import { 
  Upload, 
  Image as ImageIcon, 
  Copy, 
  Check, 
  Sparkles, 
  Loader2, 
  Zap, 
  Sun, 
  Languages, 
  User, 
  FileText, 
  Clock,
  ChevronDown,
  CheckCircle2,
  ChevronsRight,
  Wand2,
  Edit,
  RotateCcw,
  RotateCw,
  ArrowRight,
  Key,
  Video,
  X,
  History,
  Trash2,
  Dice5,
  Layers,
  Palette,
  Aperture,
  LayoutGrid,
  Download,
  Maximize2,
  Minimize2,
  TrendingUp
} from 'lucide-react';

export const UploadIcon = ({ className }: { className?: string }) => <Upload className={className} />;
export const PhotoIcon = ({ className }: { className?: string }) => <ImageIcon className={className} />;
export const CopyIcon = ({ className }: { className?: string }) => <Copy className={className} />;
export const CheckIcon = ({ className }: { className?: string }) => <Check className={className} />;
export const SparklesIcon = ({ className }: { className?: string }) => <Sparkles className={className} />;
export const LoadingIcon = ({ className }: { className?: string }) => <Loader2 className={`animate-spin ${className}`} />;
export const ZapIcon = ({ className }: { className?: string }) => <Zap className={className} />;
export const SunIcon = ({ className }: { className?: string }) => <Sun className={className} />;
export const LangIcon = ({ className }: { className?: string }) => <Languages className={className} />;
export const UserIcon = ({ className }: { className?: string }) => <User className={className} />;
export const FileTextIcon = ({ className }: { className?: string }) => <FileText className={className} />;
export const ClockIcon = ({ className }: { className?: string }) => <Clock className={className} />;
export const ChevronDownIcon = ({ className }: { className?: string }) => <ChevronDown className={className} />;
export const CheckCircleIcon = ({ className }: { className?: string }) => <CheckCircle2 className={className} />;
export const ChevronsRightIcon = ({ className }: { className?: string }) => <ChevronsRight className={className} />;
export const WandIcon = ({ className }: { className?: string }) => <Wand2 className={className} />;
export const EditIcon = ({ className }: { className?: string }) => <Edit className={className} />;
export const RotateCcwIcon = ({ className }: { className?: string }) => <RotateCcw className={className} />;
export const RotateCwIcon = ({ className }: { className?: string }) => <RotateCw className={className} />;
export const ArrowRightIcon = ({ className }: { className?: string }) => <ArrowRight className={className} />;
export const KeyIcon = ({ className }: { className?: string }) => <Key className={className} />;
export const VideoIcon = ({ className }: { className?: string }) => <Video className={className} />;
export const XIcon = ({ className }: { className?: string }) => <X className={className} />;
export const HistoryIcon = ({ className }: { className?: string }) => <History className={className} />;
export const TrashIcon = ({ className }: { className?: string }) => <Trash2 className={className} />;
export const DiceIcon = ({ className }: { className?: string }) => <Dice5 className={className} />;
export const LayersIcon = ({ className }: { className?: string }) => <Layers className={className} />;
export const PaletteIcon = ({ className }: { className?: string }) => <Palette className={className} />;
export const ApertureIcon = ({ className }: { className?: string }) => <Aperture className={className} />;
export const GridIcon = ({ className }: { className?: string }) => <LayoutGrid className={className} />;
export const DownloadIcon = ({ className }: { className?: string }) => <Download className={className} />;
export const MaximizeIcon = ({ className }: { className?: string }) => <Maximize2 className={className} />;
export const MinimizeIcon = ({ className }: { className?: string }) => <Minimize2 className={className} />;
export const TrendingUpIcon = ({ className }: { className?: string }) => <TrendingUp className={className} />;