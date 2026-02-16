import Link from 'next/link';
import type { User } from '@/lib/types';
import { Logo } from '@/components/icons/logo';
import UserNav from '@/components/dashboard/user-nav';
import AddBookmarkDialog from '@/components/dashboard/add-bookmark-dialog';

type HeaderProps = {
  user: User;
};

export default function Header({ user }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background">
      <div className="container flex h-16 items-center space-x-4 sm:justify-between sm:space-x-0">
        <div className="flex gap-6 md:gap-10">
          <Link href="/" className="flex items-center space-x-2">
            <Logo className="h-6 w-6" />
            <span className="inline-block font-bold">LinkWise</span>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <nav className="flex items-center space-x-2">
            <AddBookmarkDialog />
            <UserNav user={user} />
          </nav>
        </div>
      </div>
    </header>
  );
}
