import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import type {
  UserProfile,
  Investment,
  InvestmentUpdate,
  InvestmentCategory,
  Analytics,
  AadhaarVerification,
  PanVerification,
  ExternalBlob,
  InvestmentId,
} from "../backend";

// User Profile
export function useGetUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
}

// Analytics
export function useGetAnalytics() {
  const { actor, isFetching } = useActor();
  return useQuery<Analytics>({
    queryKey: ["analytics"],
    queryFn: async () => {
      if (!actor)
        return {
          totalInvested: BigInt(0),
          totalCurrentValue: BigInt(0),
          totalProfitLoss: BigInt(0),
        };
      return actor.getAnalytics();
    },
    enabled: !!actor && !isFetching,
  });
}

// Investments
export function useGetInvestments() {
  const { actor, isFetching } = useActor();
  return useQuery<Investment[]>({
    queryKey: ["investments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllUserInvestments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useFilterInvestmentsByCategory(category: InvestmentCategory) {
  const { actor, isFetching } = useActor();
  return useQuery<Investment[]>({
    queryKey: ["investments", "category", category],
    queryFn: async () => {
      if (!actor) return [];
      return actor.filterInvestmentsByCategory(category);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateInvestment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InvestmentUpdate) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createInvestment(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useUpdateInvestment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: InvestmentId;
      data: InvestmentUpdate;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateInvestment(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useDeleteInvestment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: InvestmentId) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteInvestment(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

// Documents
export function useGetDocuments(investmentId: InvestmentId | null) {
  const { actor, isFetching } = useActor();
  return useQuery<ExternalBlob[]>({
    queryKey: ["documents", investmentId?.toString()],
    queryFn: async () => {
      if (!actor || !investmentId) return [];
      return actor.getDocuments(investmentId);
    },
    enabled: !!actor && !isFetching && !!investmentId,
  });
}

export function useUploadDocument() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      investmentId,
      blob,
    }: {
      investmentId: InvestmentId;
      blob: ExternalBlob;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.uploadDocument(investmentId, blob);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["documents", variables.investmentId],
      });
    },
  });
}

export function useDeleteDocument() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      investmentId,
      documentIndex,
    }: {
      investmentId: InvestmentId;
      documentIndex: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteDocument(investmentId, documentIndex);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["documents", variables.investmentId],
      });
    },
  });
}

// KYC Verification
export function useGetAadhaarVerification() {
  const { actor, isFetching } = useActor();
  return useQuery<AadhaarVerification | null>({
    queryKey: ["aadhaarVerification"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getAadhaarVerification();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetPanVerification() {
  const { actor, isFetching } = useActor();
  return useQuery<PanVerification | null>({
    queryKey: ["panVerification"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getPanVerification();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useVerifyAadhaar() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (details: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.verifyAadhaar(details);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["aadhaarVerification"] });
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
}

export function useVerifyPan() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (details: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.verifyPan(details);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["panVerification"] });
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
}
