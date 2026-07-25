import { Loader2 } from "lucide-react";

const Loader = ({ label = "Loading" }) => (
  <div className="flex min-h-48 items-center justify-center text-slate-500">
    <Loader2 className="mr-2 h-5 w-5 animate-spin text-blue-600" aria-hidden="true" />
    <span className="text-sm font-medium">{label}</span>
  </div>
);

export default Loader;
