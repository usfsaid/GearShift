import LoginPage from "./LoginPage";
import reducer from "./authSlice";

export { default as LoginPage } from "./LoginPage";
export * from "./authSlice";

const authFeature = {
  key: "login",
  path: "/login",
  public: true,
  component: LoginPage,
  reducerKey: "auth",
  reducer,
};

export default authFeature;
