import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { BackToTop, Footer, Header, ScrollReveal } from './components/Layout.jsx';   // 1. add ScrollReveal
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Adoption from './pages/Adoption.jsx';
import CatProfile from './pages/CatProfile.jsx';
import AdoptionForm from './pages/AdoptionForm.jsx';
import Guide from './pages/Guide.jsx';
import Shelter from './pages/Shelter.jsx';
import Contact from './pages/Contact.jsx';
import Account from './pages/Account.jsx';

// Scroll to top on route change
function ScrollTop() {
  const { pathname, state } = useLocation();
  useEffect(() => { if (!state?.scroll) window.scrollTo(0, 0); }, [pathname, state]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();                                                
  return (
    <>
      <ScrollTop />
      <Header />
      <main key={pathname} className="page-enter">                                   
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/adoption" element={<Adoption />} />
          <Route path="/adoption/:id" element={<CatProfile />} />
          <Route path="/adoption/:id/apply" element={<AdoptionForm />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="/shelter" element={<Shelter />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/account" element={<Account />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
      <BackToTop />
      <ScrollReveal />                                                               
    </>
  );
}