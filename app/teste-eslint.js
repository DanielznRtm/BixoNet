// Arquivo de teste do CI: erro proposital do ESLint (react/jsx-key)
export default function TesteEslint() {
  return ["a", "b"].map((letra) => <p>{letra}</p>);
}
