const KEY = "userid";

export function get_user_id() {
  let user_id = sessionStorage.getItem(KEY);
  return user_id;
}
export function set_user_id(user_id) {
  sessionStorage.setItem(KEY, user_id);
}
