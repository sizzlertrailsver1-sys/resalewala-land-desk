import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Language } from './types';
import { PORTAL_META, PortalId, readPortalFromHash } from './utils/router';
import { BuyersPortal } from './portals/BuyersPortal';
import { FarmhousePortal } from './portals/FarmhousePortal';
import { OwnersPortal } from './portals/OwnersPortal';
import { BrokersPortal } from './portals/BrokersPortal';
import { DevelopersPortal } from './portals/DevelopersPortal';
import { LandDeskApp } from './portals/LandDeskApp';

export default function App() {
  const [portal, setPortal] = React.useState<PortalId>(() => readPortalFromHash());
  const [lang, setLang] = React.useState<Language>('en');
  const [toast, setToast] = React.useState<string | null>(null);

  const notify = React.useCallback((msg: string) => {
    setToast(msg);
  }, []);

  React.useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  React.useEffect(() => {
    const onHash = () => setPortal(readPortalFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  React.useEffect(() => {
    document.title = `${PORTAL_META[portal].name} — ${PORTAL_META[portal].tagline}`;
  }, [portal]);

  const switchPortal = (next: PortalId) => {
    window.location.hash = PORTAL_META[next].hash;
    setPortal(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {portal === 'buyers' && (
        <BuyersPortal lang={lang} setLang={setLang} onSwitchPortal={switchPortal} onNotify={notify} />
      )}
      {portal === 'farmhouse' && (
        <FarmhousePortal lang={lang} setLang={setLang} onSwitchPortal={switchPortal} onNotify={notify} />
      )}
      {portal === 'owners' && (
        <OwnersPortal lang={lang} setLang={setLang} onSwitchPortal={switchPortal} onNotify={notify} />
      )}
      {portal === 'brokers' && (
        <BrokersPortal lang={lang} setLang={setLang} onSwitchPortal={switchPortal} onNotify={notify} />
      )}
      {portal === 'developers' && (
        <DevelopersPortal lang={lang} setLang={setLang} onSwitchPortal={switchPortal} onNotify={notify} />
      )}
      {portal === 'desk' && <LandDeskApp onSwitchPortal={switchPortal} onNotify={notify} />}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-xl bg-forest-950 px-4 py-3 text-xs font-medium text-white shadow-2xl ring-1 ring-white/15">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}
