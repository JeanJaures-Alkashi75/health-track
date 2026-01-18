import { useState, useEffect } from 'react';
import { User, Dog, Plus, ArrowLeft, LayoutDashboard, ClipboardList, Files, LogOut, X, TrendingUp, TrendingDown } from 'lucide-react';
import type { HealthMember, HealthRecord, HealthDocument } from './types/Membres'; 
import { useKindeAuth } from "@kinde-oss/kinde-auth-react";

function App() {
  const { login, register, isAuthenticated, isLoading, logout, user } = useKindeAuth();

  // --- ÉTATS (STATES) ---
  const [currentTheme, setCurrentTheme] = useState('nord');
  const [selectedMember, setSelectedMember] = useState<HealthMember | null>(null);
  
  const [members, setMembers] = useState<HealthMember[]>(() => {
    const saved = localStorage.getItem('family_members');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'ALK DEV', type: 'human', theme: 'emerald', records: [], documents: [] },
      { id: '2', name: 'Rex', type: 'animal', theme: 'cupcake', records: [], documents: [] },
    ];
  });

  useEffect(() => {
    localStorage.setItem('family_members', JSON.stringify(members));
  }, [members]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<'human' | 'animal'>('human');

  // --- FONCTIONS ---
  const handleSelectMember = (member: HealthMember) => {
    setSelectedMember(member);
    setCurrentTheme(member.theme);
  };

  const handleBack = () => {
    setSelectedMember(null);
    setCurrentTheme('nord');
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const newMember: HealthMember = {
      id: Date.now().toString(),
      name: newName,
      type: newType,
      theme: newType === 'human' ? 'emerald' : 'cupcake',
      records: [],
      documents: []
    };
    setMembers([...members, newMember]);
    setNewName('');
    setIsModalOpen(false);
  };

  // --- LOGIQUE SANTÉ ---
  const addHealthRecord = (weight: number, height?: number) => {
    if (!selectedMember) return;
    const newRecord: HealthRecord = { id: Date.now().toString(), date: new Date().toLocaleDateString('fr-FR'), weight, height };
    const updatedMembers = members.map(m => m.id === selectedMember.id ? { ...m, records: [newRecord, ...(m.records || [])] } : m);
    setMembers(updatedMembers);
    setSelectedMember({ ...selectedMember, records: [newRecord, ...(selectedMember.records || [])] });
  };

  const deleteHealthRecord = (recordId: string) => {
    if (!selectedMember) return;
    const updatedRecords = (selectedMember.records || []).filter(r => r.id !== recordId);
    const updatedMembers = members.map(m => m.id === selectedMember.id ? { ...m, records: updatedRecords } : m);
    setMembers(updatedMembers);
    setSelectedMember({ ...selectedMember, records: updatedRecords });
  };

  const addDocument = (name: string, type: any) => {
    if (!selectedMember) return;
    const newDoc: HealthDocument = { id: Date.now().toString(), name, type, date: new Date().toLocaleDateString('fr-FR') };
    const updatedMembers = members.map(m => m.id === selectedMember.id ? { ...m, documents: [newDoc, ...(m.documents || [])] } : m);
    setMembers(updatedMembers);
    setSelectedMember({ ...selectedMember, documents: [newDoc, ...(selectedMember.documents || [])] });
  };

  const deleteDocument = (docId: string) => {
    if (!selectedMember) return;
    const updatedDocs = (selectedMember.documents || []).filter(d => d.id !== docId);
    const updatedMembers = members.map(m => m.id === selectedMember.id ? { ...m, documents: updatedDocs } : m);
    setMembers(updatedMembers);
    setSelectedMember({ ...selectedMember, documents: updatedDocs });
  };

  const calculateVitality = (member: HealthMember) => {
    let score = 20;
    if (member.records && member.records.length > 0) score += 40;
    if (member.documents && member.documents.length > 0) score += 40;
    return score;
  };

  const getHealthTips = (type: 'human' | 'animal') => {
    return type === 'human' 
      ? ["Boire 1.5L d'eau", "30min de marche", "Vaccin annuel"] 
      : ["Vérifier les dents", "Vaccin rage", "Poids contrôlé"];
  };

  // --- RENDU ---
  if (isLoading) return <div className="h-screen flex items-center justify-center bg-base-200"><span className="loading loading-spinner loading-lg text-primary"></span></div>;

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-200 p-4">
        <div className="card w-full max-w-md bg-base-100 shadow-2xl border-t-4 border-primary p-8 text-center">
            <h1 className="text-4xl font-black mb-6 tracking-tighter text-primary">FamilyHealth</h1>
            <button onClick={() => login()} className="btn btn-primary w-full mb-3">Se connecter</button>
            <button onClick={() => register()} className="btn btn-outline w-full">Créer un compte</button>
        </div>
      </div>
    );
  }

  const exportHealthSummary = () => {
    if (!selectedMember) return;
    
    const lastWeight = selectedMember.records?.[0]?.weight || "Non renseigné";
    const docsCount = selectedMember.documents?.length || 0;
    
    const summary = `
      FICHE SANTÉ : ${selectedMember.name.toUpperCase()}
      ---------------------------
      Type : ${selectedMember.type === 'human' ? 'Humain' : 'Animal'}
      Dernier poids : ${lastWeight} kg
      Documents au dossier : ${docsCount}
      Vitalité du dossier : ${calculateVitality(selectedMember)}%
      ---------------------------
      Généré via FamilyHealth
    `;
    
    navigator.clipboard.writeText(summary);
    alert("Résumé copié dans le presse-papier !");
  };

  return (
    <div data-theme={currentTheme} className="min-h-screen bg-base-200 transition-colors duration-500">
      {selectedMember ? (
        <div className="flex flex-col min-h-screen">
          <div className="navbar bg-base-100 shadow-md px-4 lg:px-8">
            <div className="flex-1">
              <button onClick={handleBack} className="btn btn-ghost gap-2 font-bold"><ArrowLeft size={20} /> Retour</button>
            </div>
            <div className="flex-none gap-4">
                <select 
  className="select select-bordered select-xs text-white" 
  value={currentTheme} 
  onChange={(e) => {
    const nt = e.target.value;
    setCurrentTheme(nt);
    setMembers(members.map(m => m.id === selectedMember.id ? {...m, theme: nt} : m));
  }}
>
  <option value="nord">Nord</option>
  <option value="emerald">Émeraude</option>
  <option value="cupcake">Cupcake</option>
  <option value="luxury">Luxury</option>
  <option value="coffee">Coffee</option>
  <option value="night">Night (Sombre)</option> {/* Nouveau thème ajouté ici */}
</select>
              <div className="flex items-center gap-3">
  <button 
    onClick={exportHealthSummary} 
    className="btn btn-ghost btn-xs text-primary gap-1"
    title="Copier le résumé"
  >
    Partager
  </button>
  <div className="text-xl font-black italic text-primary">{selectedMember.name}</div>
</div>
            </div>
          </div>
          
          <main className="p-10 max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="col-span-1 md:col-span-3 bg-base-100 p-6 rounded-2xl shadow-xl border-t-4 border-primary">
              <div className="flex justify-between items-end mb-4 text-white">
                <div><p className="text-xs opacity-50 uppercase font-bold">Vitalité</p><p className="text-3xl font-black italic">{calculateVitality(selectedMember)}%</p></div>
                <span className={`badge badge-lg font-bold ${calculateVitality(selectedMember) > 70 ? 'badge-success' : 'badge-warning'}`}>
                  {calculateVitality(selectedMember) > 70 ? 'Complet' : 'À compléter'}
                </span>
              </div>
              <progress className="progress w-full h-4 progress-primary" value={calculateVitality(selectedMember)} max="100"></progress>
            </div>

            {/* 1. SUIVI SANTÉ AVEC MINI GRAPH */}
            <div className="card bg-base-100 shadow-xl border-t-8 border-primary">
              <div className="card-body">
                <h2 className="card-title text-primary"><LayoutDashboard /> Suivi Poids</h2>
                <div className="divider my-1"></div>
                {selectedMember.records && selectedMember.records.length > 0 ? (
                  <div className="space-y-4">
                    <div className="stats shadow bg-primary text-primary-content w-full relative">
                      <div className="stat p-4">
                        <div className="stat-title text-white opacity-70 text-xs">Poids Actuel</div>
                        <div className="stat-value text-2xl text-white">{selectedMember.records[0].weight} kg</div>
                        <button onClick={() => deleteHealthRecord(selectedMember.records![0].id)} className="btn btn-ghost btn-xs text-white/50 absolute top-1 right-1"><X size={14}/></button>
                      </div>
                    </div>
                    {selectedMember.records.length > 1 && (
                      <div className="bg-base-200 p-3 rounded-lg border border-base-300">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-[10px] font-bold opacity-50 uppercase">Tendance</span>
                          {selectedMember.records[0].weight > selectedMember.records[1].weight ? <TrendingUp size={14} className="text-error"/> : <TrendingDown size={14} className="text-success"/>}
                        </div>
                        <div className="flex items-end gap-2 h-8">
                          <div className="bg-primary/20 w-full rounded-t h-1/2"></div>
                          <div className={`w-full rounded-t ${selectedMember.records[0].weight > selectedMember.records[1].weight ? 'bg-error h-full' : 'bg-success h-1/3'}`}></div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : <div className="py-6 text-center italic opacity-40">Aucune pesée</div>}
                <button onClick={() => { const p = prompt("Poids (kg) :"); if(p) addHealthRecord(parseFloat(p)); }} className="btn btn-primary btn-outline btn-sm mt-4 w-full">Peser</button>
              </div>
            </div>

            {/* 2. DOCUMENTS AVEC SUPPRESSION */}
            <div className="card bg-base-100 shadow-xl border-t-8 border-secondary">
              <div className="card-body">
                <h2 className="card-title text-secondary"><Files /> Documents</h2>
                <div className="divider my-1"></div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {selectedMember.documents && selectedMember.documents.length > 0 ? selectedMember.documents.map(doc => (
                    <div key={doc.id} className="group flex items-center justify-between bg-base-200 p-2 rounded-lg border-l-4 border-secondary transition-all">
                      <div className="flex flex-col"><span className="font-bold text-[11px] text-white">{doc.name}</span><span className="opacity-50 text-[9px]">{doc.date}</span></div>
                      <button onClick={() => deleteDocument(doc.id)} className="btn btn-ghost btn-xs text-error opacity-0 group-hover:opacity-100"><X size={14}/></button>
                    </div>
                  )) : <div className="py-6 text-center italic opacity-40 text-sm">Aucun document</div>}
                </div>
                <button onClick={() => { const n = prompt("Nom du document :"); if(n) addDocument(n, 'Ordonnance'); }} className="btn btn-secondary btn-outline btn-sm mt-auto w-full">Ajouter</button>
              </div>
            </div>

            {/* 3. CONSEILS */}
            <div className="card bg-base-100 shadow-xl border-t-8 border-accent">
              <div className="card-body">
                <h2 className="card-title text-accent"><ClipboardList /> Conseils</h2>
                <div className="divider my-1"></div>
                {getHealthTips(selectedMember.type).map((tip, i) => (
                  <div key={i} className="flex gap-2 items-center bg-accent/10 p-2 rounded text-[11px] text-white font-medium border-l-2 border-accent">{tip}</div>
                ))}
              </div>
            </div>
          </main>
        </div>
      ) : (
        /* VUE SÉLECTION PROFIL */
        <div className="max-w-5xl mx-auto pt-20 px-4">
          <div className="flex justify-end mb-10"><button onClick={() => logout()} className="btn btn-ghost btn-sm text-error gap-2"><LogOut size={16} /> Déconnexion</button></div>
          <header className="text-center mb-16">
            <h1 className="text-6xl font-black mb-4 tracking-tighter italic">FamilyHealth</h1>
            <p className="text-xl opacity-60">Bonjour {user?.givenName}, qui souhaitez-vous suivre ?</p>
          </header>
          <div className="flex flex-wrap justify-center gap-12">
            {members.map((member) => (
              <button key={member.id} onClick={() => handleSelectMember(member)} className="group flex flex-col items-center gap-5 transition-all hover:scale-110">
                <div className={`w-36 h-36 rounded-full flex items-center justify-center shadow-xl ${member.type === 'human' ? 'bg-primary' : 'bg-secondary'}`}>
                  {member.type === 'human' ? <User size={70} className="text-primary-content" /> : <Dog size={70} className="text-secondary-content" />}
                </div>
                <span className="text-2xl font-black">{member.name}</span>
              </button>
            ))}
            <button onClick={() => setIsModalOpen(true)} className="group flex flex-col items-center gap-5">
              <div className="w-36 h-36 rounded-full border-4 border-dashed border-base-content/20 flex items-center justify-center group-hover:border-primary transition-all">
                <Plus size={40} className="opacity-20 group-hover:opacity-100" />
              </div>
              <span className="text-2xl font-black opacity-20">Ajouter</span>
            </button>
          </div>
        </div>
      )}

      {/* MODAL AJOUT */}
      {isModalOpen && (
        <div className="modal modal-open">
          <div className="modal-box text-white">
            <h3 className="font-bold text-lg mb-4">Nouveau membre</h3>
            <form onSubmit={handleAddMember} className="space-y-4">
              <input type="text" placeholder="Nom" className="input input-bordered w-full" value={newName} onChange={(e) => setNewName(e.target.value)} required />
              <select className="select select-bordered w-full" value={newType} onChange={(e) => setNewType(e.target.value as 'human' | 'animal')}>
                <option value="human">Humain</option>
                <option value="animal">Animal</option>
              </select>
              <div className="modal-action">
                <button type="submit" className="btn btn-primary w-full">Créer</button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-ghost">Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;