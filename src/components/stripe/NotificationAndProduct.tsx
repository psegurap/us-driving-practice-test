"use client";
import Notification from "@/components/stripe/Notification";
import ProductDetails from "@/components/stripe/ProductDetails";
import { useState } from "react";

import { EstadoType, ModalsProductType } from "@/types";

export default function NotificationAndProduct({
  estado,
  showOverlays,
  updateOverlays,
}: {
  estado: EstadoType;
  showOverlays: ModalsProductType;
  updateOverlays: (changes: ModalsProductType) => void;
}) {


  return (
    <div>
      
      <ProductDetails
        estado={estado}
        showOverlays={showOverlays}
        updateOverlays={updateOverlays}
      />
      <Notification
        estado={estado}
        showOverlays={showOverlays}
        updateOverlays={updateOverlays}
      />
    </div>
  );
}
