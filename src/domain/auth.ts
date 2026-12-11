export type Entity = {
  id: string;
  code: string;
  name: string;
};

export type CurrentUser = {
  id: string;
  displayName: string;
  entity: Entity;
};
