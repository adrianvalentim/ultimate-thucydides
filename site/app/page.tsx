import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/book/1/part/1');
}
