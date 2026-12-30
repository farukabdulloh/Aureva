import { SignIn } from "@clerk/react";

function LoginPage() {
  return (
    <div>
      <h1>
        Hello World
        <SignIn />
      </h1>
    </div>
  );
}

export default LoginPage;
