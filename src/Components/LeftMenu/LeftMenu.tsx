import './LeftMenu.css';
import LogoImage from '@/assets/Brand.svg';
import MenuListItem from '../MenuListItem/MenuListItem';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { navLinks } from '../../config/navConfig';
import type { RootState } from '../../store/store';
import { preloadRoute } from '@/routes/preload';

function LeftMenu() {
  const role = useSelector((state: RootState) => state.auth.role);

  const visibleLinks = navLinks.filter((link) =>
    (link.roles as readonly (string | undefined)[]).includes(role),
  );

  return (
    <div className="Sidebar">
      <div className="imageContainer">
        <img src={LogoImage} alt="" />
      </div>
      <div className="menuList">
        <ul>
          {visibleLinks.map((link) => (
            <NavLink
              to={link.to}
              key={link.to}
              onMouseEnter={() => preloadRoute(link.to)}
              onFocus={() => preloadRoute(link.to)}
            >
              {({ isActive }) => (
                <MenuListItem
                  text={link?.label}
                  image={link?.image}
                  activeImage={link?.activeImage}
                  isActive={isActive}
                />
              )}
            </NavLink>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default LeftMenu;
