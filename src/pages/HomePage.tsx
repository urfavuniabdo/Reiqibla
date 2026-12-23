import { CmsSectionList } from '../components/CmsSectionList';
import { useCms } from '../context/CmsContext';

export function HomePage() {
  const { getSectionsForPage } = useCms();
  return <CmsSectionList sections={getSectionsForPage('home')} />;
}
