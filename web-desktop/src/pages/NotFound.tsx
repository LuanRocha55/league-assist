import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="flex min-h-screen items-center justify-center px-6">
    <div className="panel p-8 text-center max-w-sm">
      <h1 className="text-5xl text-primary">404</h1>
      <p className="mt-3 text-muted-foreground">Essa página não existe.</p>
      <Link to="/" className="btn-gold mt-6">Voltar ao início</Link>
    </div>
  </div>
);

export default NotFound;
