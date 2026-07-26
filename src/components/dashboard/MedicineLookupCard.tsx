import { useState } from "react";
import { Pill, ExternalLink, ShieldAlert, FileText, AlertTriangle, Activity } from "lucide-react";

export interface MedicineLookupData {
    name: string;
    setId: string;
    labeler: string;
    indications: string;
    dosageAndAdmin: string;
    warnings: string;
    contraindications: string;
    adverseReactions: string;
    drugInteractions: string;
    labelUrl: string;
    notFound?: boolean;
}

type Tab = "overview" | "dosage" | "warnings" | "sideEffects";

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Indications", icon: FileText },
    { id: "dosage", label: "Dosage", icon: Activity },
    { id: "warnings", label: "Warnings", icon: ShieldAlert },
    { id: "sideEffects", label: "Side Effects", icon: AlertTriangle },
];

export default function MedicineCard({ data }: { data: MedicineLookupData }) {
    const [activeTab, setActiveTab] = useState<Tab>("overview");

    if (data.notFound) {
        return (
            <div className="w-full max-w-lg rounded-2xl border border-amber-500/30 bg-zinc-900/90 p-5 shadow-xl text-zinc-300">
                <div className="flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                    <div>
                        <h4 className="text-sm font-semibold text-white">Medication Not Found</h4>
                        <p className="text-xs text-zinc-400 mt-0.5">
                            No FDA DailyMed label found for "{data.name}".
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-xl rounded-2xl border border-blue-500/20 bg-zinc-900/90 backdrop-blur-md p-5 shadow-xl space-y-4">
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center shrink-0">
                        <Pill className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                        <h3 className="text-base font-bold text-white leading-tight capitalize">{data.name}</h3>
                        {data.labeler && <p className="text-xs text-zinc-400 mt-0.5">{data.labeler}</p>}
                    </div>
                </div>
                {data.labelUrl && (
                    <a
                        href={data.labelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-xs font-medium text-blue-400 hover:bg-blue-500/20 transition-colors shrink-0"
                    >
                        <span>FDA Label</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                )}
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap border-b border-zinc-800 gap-1 pb-1">
                {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${isActive
                                ? "bg-blue-600 text-white"
                                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60"
                                }`}
                        >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{tab.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* Tab Content */}
            <div className="text-xs text-zinc-300 leading-relaxed max-h-52 overflow-y-auto pr-1 space-y-2">
                {activeTab === "overview" && (
                    <div>
                        <span className="font-semibold text-white block mb-1">Uses & Indications:</span>
                        <p>{data.indications}</p>
                    </div>
                )}
                {activeTab === "dosage" && (
                    <div>
                        <span className="font-semibold text-white block mb-1">Dosage & Administration:</span>
                        <p>{data.dosageAndAdmin}</p>
                    </div>
                )}
                {activeTab === "warnings" && (
                    <div className="space-y-3">
                        <div>
                            <span className="font-semibold text-amber-400 block mb-1">Warnings & Precautions:</span>
                            <p>{data.warnings}</p>
                        </div>
                        {data.contraindications && (
                            <div>
                                <span className="font-semibold text-red-400 block mb-1">Contraindications:</span>
                                <p>{data.contraindications}</p>
                            </div>
                        )}
                    </div>
                )}
                {activeTab === "sideEffects" && (
                    <div>
                        <span className="font-semibold text-white block mb-1">Adverse Reactions / Side Effects:</span>
                        <p>{data.adverseReactions}</p>
                    </div>
                )}
            </div>

            {/* Source badge */}
            <p className="text-[10px] text-zinc-600">Source: FDA DailyMed Official Drug Label</p>
        </div>
    );
}
