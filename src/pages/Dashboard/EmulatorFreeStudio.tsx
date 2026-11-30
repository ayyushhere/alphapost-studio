import React, { useState } from 'react';
import { Smartphone, Download, Plus, Trash2, ShieldCheck, Copy, Check } from 'lucide-react';

interface EmulatorInstance {
  id: string;
  name: string;
  proxyHostPort: string;
  apiLevel: string;
  ramMb: number;
}

export const EmulatorFreeStudio: React.FC = () => {
  const [instances, setInstances] = useState<EmulatorInstance[]>([
    { id: '1', name: 'AlphaDroid_01', proxyHostPort: '127.0.0.1:8080', apiLevel: 'android-34', ramMb: 2048 },
    { id: '2', name: 'AlphaDroid_02', proxyHostPort: '', apiLevel: 'android-34', ramMb: 2048 },
  ]);
  const [newName, setNewName] = useState('AlphaDroid_03');
  const [newProxy, setNewProxy] = useState('');
  const [copiedPs, setCopiedPs] = useState(false);

  const generatedPowerShell = `# AlphaStudio Emulator Free - Official Google Android SDK Launcher
# Requires official Android Command Line Tools (sdkmanager, avdmanager, emulator)

# 1. Verify Virtualization (VT-x / AMD-V) before boot
systeminfo | Select-String "Virtualization"

# 2. Create & Boot Isolated Instances with Per-Instance Proxy Routing
${instances
  .map(
    (inst) => `# Instance: ${inst.name}
avdmanager create avd -n "${inst.name}" -k "system-images;${inst.apiLevel};google_apis;x86_64" --force
Start-Process emulator -ArgumentList "-avd ${inst.name} -memory ${inst.ramMb}${
      inst.proxyHostPort ? ` -http-proxy http://${inst.proxyHostPort}` : ''
    } -no-snapshot-load"`
  )
  .join('\n\n')}`;

  const handleDownloadScript = () => {
    const blob = new Blob([generatedPowerShell], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'launch-emulators.ps1';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="nb-card-accent p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#A1A1AA] border-2 border-[#FAFAFA] flex items-center justify-center text-[#09090B]">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-[#FAFAFA]">
              Emulator Free (Windows Multi-Instance Android Manager)
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Configure isolated Android emulators using Google's official Android tools with dedicated per-instance proxy &amp; VT-x verification.
            </p>
          </div>
        </div>
        <span className="font-mono text-[10px] font-bold px-2.5 py-1 rounded bg-[#181822] text-[#4ADE80] border border-[#4ADE80]/50 flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" /> OFFICIAL GOOGLE SDK
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 nb-card-static p-6 space-y-4">
          <h3 className="font-display text-sm font-extrabold text-[#FAFAFA]">Add Emulator Profile</h3>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="AVD Name (e.g. AlphaDroid_03)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="nb-input w-full px-3 py-2 text-xs font-mono"
            />
            <input
              type="text"
              placeholder="Dedicated HTTP Proxy (host:port or user:pass@host:port)"
              value={newProxy}
              onChange={(e) => setNewProxy(e.target.value)}
              className="nb-input w-full px-3 py-2 text-xs font-mono"
            />
            <button
              onClick={() => {
                if (!newName.trim()) return;
                setInstances((prev) => [
                  ...prev,
                  {
                    id: String(Date.now()),
                    name: newName.replace(/\s+/g, '_'),
                    proxyHostPort: newProxy.trim(),
                    apiLevel: 'android-34',
                    ramMb: 2048,
                  },
                ]);
                setNewName(`AlphaDroid_0${instances.length + 2}`);
                setNewProxy('');
              }}
              className="nb-btn-yellow w-full py-2.5 text-xs flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add Isolated Instance
            </button>
          </div>

          <div className="space-y-2 pt-3 border-t-2 border-[#2B2B36]">
            {instances.map((inst) => (
              <div key={inst.id} className="p-3 rounded-lg bg-[#0D0D12] border border-[#2B2B36] flex items-center justify-between text-xs">
                <div>
                  <span className="font-mono font-bold text-[#FAFAFA] block">{inst.name}</span>
                  <span className="font-mono text-[10px] text-[#22D3EE]">
                    {inst.proxyHostPort ? `Proxy: ${inst.proxyHostPort}` : 'Direct Host IP'} · {inst.apiLevel}
                  </span>
                </div>
                <button
                  onClick={() => setInstances((prev) => prev.filter((x) => x.id !== inst.id))}
                  className="text-[#FF5E3A]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 nb-card-static p-6 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b-2 border-[#2B2B36]">
            <span className="font-mono text-xs font-extrabold text-[#FFD21F]">
              launch-emulators.ps1 (Windows Runner Script)
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(generatedPowerShell);
                  setCopiedPs(true);
                  setTimeout(() => setCopiedPs(false), 1500);
                }}
                className="nb-btn-dark text-xs px-3 py-1.5 flex items-center gap-1"
              >
                {copiedPs ? <Check className="w-3 h-3 text-[#4ADE80]" /> : <Copy className="w-3 h-3" />}
                {copiedPs ? 'Copied' : 'Copy'}
              </button>
              <button onClick={handleDownloadScript} className="nb-btn-yellow text-xs px-3.5 py-1.5 flex items-center gap-1">
                <Download className="w-3.5 h-3.5" /> Download .PS1
              </button>
            </div>
          </div>

          <pre className="p-4 rounded-lg bg-[#0D0D12] border border-[#2B2B36] font-mono text-xs text-[#4ADE80] overflow-x-auto max-h-[380px]">
            {generatedPowerShell}
          </pre>
        </div>
      </div>
    </div>
  );
};
