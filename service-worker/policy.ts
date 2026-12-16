type RequestContext = {
  sameOrigin: boolean;
  url: URL;
  request: Pick<Request, "mode">;
};

export const isLocalApi = ({ sameOrigin, url }: RequestContext) =>
  sameOrigin && url.pathname.startsWith("/api/");

export const isLocalHomeNavigation = ({
  sameOrigin,
  request,
  url,
}: RequestContext) =>
  sameOrigin && request.mode === "navigate" && url.pathname === "/";
