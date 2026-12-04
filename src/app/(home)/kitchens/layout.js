import CompareTray from '@/components/student/CompareTray/page';
export default function Layout({ children }) {
  return (
    <>
      {children}
      <CompareTray />
    </>
  );
}
