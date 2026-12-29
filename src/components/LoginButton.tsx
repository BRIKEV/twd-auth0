import { Button } from "./ui/button";

const LoginButton = () => {
  return (
    <Button size="lg" className="h-12 px-7 text-base" asChild>
      <a href="/auth/login">Log In</a>
    </Button>
  );
};

export default LoginButton;
