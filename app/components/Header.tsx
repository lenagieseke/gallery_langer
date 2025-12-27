// components/Header.tsx
import Link from "next/link";
import HeaderNav from "./HeaderNav";



const Header = () => {
    return (
        <header className="site-header">
            {/* Left: Site name */}
                <Link href="/" className="site-header-name">
                    Hubert Langer
                </Link>

            {/* Right: Buttons*/}
            <div className="flex items-center gap-4">
                 <HeaderNav />
            </div>
        </header>
    );
}

export default Header;