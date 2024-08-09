const { Skeleton } = require("../ui/skeleton");

const FormInputSkeleton = () => {
  return (
    <div className="space-y-1">
      <Skeleton className="w-32 h-5 rounded-3" />
      <Skeleton className="w-full h-11 rounded-3" />
    </div>
  );
};

const ImageUploadSkeleton = () => {
  return <Skeleton className="size-20 rounded-3" />;
};

const ButtonSkeleton = () => {
  return <Skeleton className="w-32 h-12 rounded-3" />;
};

const SkeletonSeparator = () => {
  return <div className="w-full border border-soft" />;
};

const FormSkeletonWrapper = ({ children }) => {
  return (
    <div className="mt-5">
      <div className="-mx-6 -my-4 py-4 px-6 scrollbar-thin max-h-[calc(100vh-200px)] overflow-y-auto">
        <div className="space-y-6 ">{children}</div>
      </div>
      <div className="mt-4 -mx-6 px-6 border-t border-soft flex pt-4 flex-row justify-end gap-2">
        <ButtonSkeleton />
        <ButtonSkeleton />
      </div>
    </div>
  );
};

export {
  FormInputSkeleton,
  FormSkeletonWrapper,
  ButtonSkeleton,
  ImageUploadSkeleton,
  SkeletonSeparator,
};
