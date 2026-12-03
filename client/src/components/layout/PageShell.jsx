import NavBar from './NavBar';
import Footer from './Footer';
import ToastContainer from '../ui/Toast';

export function PageShell({ padTop = true, children }) {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <NavBar />
      <main
        id="main-content"
        className={`page-main ${padTop ? 'page-main--padded' : ''}`.trim()}
      >
        {children}
      </main>
      <Footer />
      <ToastContainer />
    </>
  );
}

export default PageShell;
