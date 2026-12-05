import { useState } from "react";
import { Box } from "@mui/material";
import { useRouter } from "@tanstack/react-router";
import { CardError } from "#/components/molecules";

const RouteError = () => {
  const router = useRouter();
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = async () => {
    setIsRetrying(true);
    try {
      await router.invalidate();
    } finally {
      setIsRetrying(false);
    }
  };

  return (
    <Box sx={{ display: "flex", justifyContent: "center", px: 2, py: 10 }}>
      <CardError
        title="Loading error"
        labelButton="Retry"
        isRefetching={isRetrying}
        onClickRefetch={handleRetry}
        propsAlert={{
          anotherError: "ページを読み込めませんでした。再試行してください。",
        }}
      />
    </Box>
  );
};

export default RouteError;
