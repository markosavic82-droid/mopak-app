import { useState, useMemo } from 'react';
import useMopakContext from '../hooks/useMopakContext';
import { findLok } from '../config/mopakConfig';
import {
  generateZadaci,
  generateProizvodnjaNalozi,
  generateMagacinTasks,
} from '../mock/mopakMockData';
import ZadaciKanban from '../components/zadaci/ZadaciKanban';
import ProizvodnjaView from '../components/zadaci/ProizvodnjaView';
import MagacinBoard from '../components/zadaci/MagacinBoard';

export default function ZadaciPage() {
  const { activeLok, showToast, stanje } = useMopakContext();
  const [nalpiozi, setNalpiozi] = useState(() => generateProizvodnjaNalozi(stanje));
  const [magTasks, setMagTasks] = useState(() => generateMagacinTasks(stanje));
  const zadaci = useMemo(() => generateZadaci(stanje), [stanje]);

  const lokTip = findLok(activeLok)?.tip;
  const isProizvodnja = lokTip === 'proizvodnja';
  const isCM = activeLok === 'cm';

  if (isProizvodnja) {
    return (
      <ProizvodnjaView
        activeLok={activeLok}
        nalpiozi={nalpiozi}
        setNalpiozi={setNalpiozi}
        showToast={showToast}
        stanje={stanje}
      />
    );
  }
  if (isCM) {
    return (
      <MagacinBoard
        tasks={magTasks}
        setTasks={setMagTasks}
        showToast={showToast}
      />
    );
  }
  return <ZadaciKanban zadaci={zadaci} activeLok={activeLok} />;
}
