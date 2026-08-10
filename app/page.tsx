"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";

type CardData = {
  nameTh: string;
  nameEn: string;
  titleTh: string;
  titleEn: string;
  company: string;
  bio: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  line: string;
  tiktok: string