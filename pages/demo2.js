import { ImageUpload } from "@/components/image-upload";
import {
  MultiImageUploadOnDeletionOrder,
  MultiImageUploadWithDeletedImagesId,
} from "@/components/multi-image-upload";
import { Form, FormField } from "@/components/ui/form";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import React from "react";
import { useForm } from "react-hook-form";

export default function Demo2() {
  const form = useForm({
    defaultValues: {
      image: null,
      orderedImages: [null, null, null],
      imageData: {
        images: [],
        deletedImagesId: [],
      },
    },
  });

  function onSubmit(values) {
    console.log({ values });
  }

  return (
    <Page>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div>
            <h2>Single Image Upload</h2>

            <FormField
              name="image"
              control={form.control}
              render={({ field }) => <ImageUpload {...field} />}
            />
          </div>

          <div>
            <h2>MultiImageUploadOnDeletionOrder</h2>

            <FormField
              name="orderedImages"
              control={form.control}
              render={({ field }) => (
                <MultiImageUploadOnDeletionOrder {...field} />
              )}
            />
          </div>

          <div>
            <h2>MultiImageUploadWithDeletedImagesId</h2>
            <FormField
              name="imageData"
              control={form.control}
              render={({ field }) => (
                <MultiImageUploadWithDeletedImagesId {...field} />
              )}
            />
          </div>
        </form>
      </Form>
    </Page>
  );
}

DashboardLayoutWrapper(Demo2);
