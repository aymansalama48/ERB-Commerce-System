export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer py-4">
      <div className="container-fluid">
        <div className="row align-items-center justify-content-lg-between">

          <div className="col-lg-6 mb-lg-0 mb-4">
            <div className="copyright text-center text-sm text-muted text-lg-end">
              © {year} – Built with ❤️ by{" "}
              <strong>Ayman Salama</strong>
            </div>
          </div>

          <div className="col-lg-6">
            <ul className="nav nav-footer justify-content-center justify-content-lg-end">
              <li className="nav-item">
                <a
                  href="https://github.com/your-github-username"
                  className="nav-link text-muted"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </li>

              <li className="nav-item">
                <a
                  href="https://www.linkedin.com/in/your-linkedin"
                  className="nav-link text-muted"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
              </li>

              <li className="nav-item">
                <a
                  href="mailto:your-email@gmail.com"
                  className="nav-link text-muted"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

        </div>
      </div>
    </footer>
  );
}
