import "./MenuListItem.css";

function MenuListItem(props) {
  return (
    <div className={props.isActive ? "nav-item activeShadow" : "listItem"}>
      <img
        src={props.isActive ? props.activeImage || props.image : props.image}
        className={props.isActive ? "nav-item activeImg" : "nav-itemImg"}
        alt=""
      />
      <h3>{props.text}</h3>
      <span
        className={props.isActive ? "nav-item activeBorder" : "nav-itemBorder"}
      ></span>
    </div>
  );
}

export default MenuListItem;
