import { useEffect } from "react";
import { useDispatch } from "react-redux";

export default function useLoad(...fetchers) {
  const dispatch = useDispatch();
  useEffect(() => {
    fetchers.forEach((fetcher) => dispatch(fetcher()));
  }, [dispatch]);
}
