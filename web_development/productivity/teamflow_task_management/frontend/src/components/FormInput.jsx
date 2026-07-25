const FormInput = ({ label, id, error, className = "", ...props }) => (
  <label className={`block ${className}`} htmlFor={id}>
    <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>
    <input
      id={id}
      className="focus-ring w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
      {...props}
    />
    {error ? <span className="mt-1 block text-xs font-medium text-rose-600">{error}</span> : null}
  </label>
);

export default FormInput;
