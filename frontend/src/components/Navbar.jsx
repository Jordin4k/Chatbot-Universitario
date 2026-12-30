function Navbar() {
  return (
    <nav className="navbar navbar-dark bg-primary px-4 shadow">
      <div className="container-fluid">
        <span className="navbar-brand fw-bold fs-4">
          Asistente Virtual Universitario
        </span>
        <span className="text-white-50 small d-none d-md-block">
          Powered by Flowise + Mistral 7B
        </span>
      </div>
    </nav>
  )
}

export default Navbar
