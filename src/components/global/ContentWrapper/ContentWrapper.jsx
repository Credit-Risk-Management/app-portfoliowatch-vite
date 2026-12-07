import { $auth } from '@fyclabs/tools-fyc-react/signals';
import Loader from '@src/components/global/Loader';
import AppShell from '@src/components/global/Navigation/AppShell';
import { $global } from '@src/signals';

const ContentWrapper = ({ children, className = '', fluid }) => {
  if ($auth.value?.isLoading) {
    return (
      <div className="min-vh-100 w-100 d-flex justify-content-center align-items-center bg-app-canvas">
        <Loader
          message={$auth.value?.isLoadingMessage ?? 'Loading...'}
          className="text-center"
        />
      </div>
    );
  }

  if ($global.value?.isSignedIn) {
    return (
      <div className={`bg-app-canvas ${className}`.trim()}>
        <AppShell>{children}</AppShell>
      </div>
    );
  }

  return <div className={`min-vh-100 ${className}`.trim()}>{children}</div>;
};

export default ContentWrapper;