const fs = require('fs');
const path = 'apps/frontend/src/components/LandingPage.tsx';
let data = fs.readFileSync(path, 'utf8');

// 1. replace openAuthModal
data = data.replace(
  /const openAuthModal = \(mode: AuthMode = 'login'\) => \{[\s\S]*?setShowAuth\(true\);\s*\};/,
  "const openAuthModal = (mode: AuthMode = 'login') => { navigate(`/${mode}`); };"
);

// 2. drop everything between {showAuth && ( and the closing )} of the modal
// We will just disable the modal rendering completely by replacing showAuth && ( with false && (
data = data.replace(/\{showAuth && \(/, "{false && (");

fs.writeFileSync(path, data);
console.log('done');
