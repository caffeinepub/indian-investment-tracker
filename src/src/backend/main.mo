import Array "mo:core/Array";
import List "mo:core/List";
import Set "mo:core/Set";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import Blob "mo:core/Blob";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Int "mo:core/Int";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Storage "blob-storage/Storage";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";

actor {
  type RsPaisa = Nat;
  type InvestmentId = Nat;
  type AssetCode = Text;
  type PropertyId = Nat;

  public type InvestmentCategory = {
    #nationalSavingsSchemes;
    #pensionSchemes;
    #privatePensionPlans;
    #ulip;
    #debtFunds;
    #seniorCitizenSavingsScheme;
    #realEstate;
    #sovereignGoldBonds;
    #nps;
    #ppf;
    #equity;
    #mutualFunds;
    #stocks;
    #bonds;
    #silverBonds;
    #postOfficeSchemes;
    #bankFds;
    #corporateFds;
    #chits;
    #other;
  };

  public type UserProfile = {
    name : Text;
    dob : Text;
    email : Text;
    phone : Text;
    nominee : ?Nominee;
    permanentAddress : ?Address;
    temporaryAddress : ?Address;
    kycCompleted : Bool;
    riskAppetite : { #low; #medium; #high };
  };

  public type Nominee = {
    name : Text;
    relationship : Text;
    contact : Text;
  };

  public type Address = {
    street : Text;
    city : Text;
    state : Text;
    pincode : Text;
    country : Text;
  };

  public type Investment = {
    id : InvestmentId;
    user : Principal;
    category : InvestmentCategory;
    name : Text;
    investedAmount : RsPaisa;
    currentValue : RsPaisa;
    purchaseDate : Int;
    notes : Text;
    documents : [Storage.ExternalBlob];
    createdAt : Int;
    updatedAt : Int;
  };

  public type Analytics = {
    totalInvested : RsPaisa;
    totalCurrentValue : RsPaisa;
    totalProfitLoss : RsPaisa;
  };

  public type AadhaarVerification = {
    status : Bool;
    details : Text;
    verifiedAt : Int;
  };

  public type PanVerification = {
    status : Bool;
    details : Text;
    verifiedAt : Int;
  };

  public type InvestmentInsight = {
    riskLevel : { #low; #medium; #high };
    diversificationSuggestions : Text;
    summary : Text;
  };

  public type BankFD = {
    id : Nat;
    bankName : Text;
    amount : Nat;
    interestRate : Float;
    startDate : Int;
    endDate : Int;
    documents : [Storage.ExternalBlob];
  };

  public type MutualFund = {
    id : Nat;
    fundName : Text;
    fundType : Text;
    amount : Nat;
    nav : Float;
    purchaseDate : Int;
    currentNav : Float;
    documents : [Storage.ExternalBlob];
  };

  public type Share = {
    id : Nat;
    companyName : Text;
    quantity : Nat;
    purchasePrice : Float;
    purchaseDate : Int;
    documents : [Storage.ExternalBlob];
  };

  public type KYCDetails = {
    permanentAddress : Address;
    nominee : Nominee;
  };

  type TransactionId = Nat;
  public type FlowType = {
    #investment;
    #withdrawal;
  };

  type VendorId = Nat;

  public type PortfolioStats = {
    totalAmount : Nat;
    totalInvested : Nat;
    totalProfitLoss : Nat;
    equityPercentage : Float;
    debtPercentage : Float;
    realEstatePercentage : Float;
    othersPercentage : Float;
  };

  var nextInvestmentId : InvestmentId = 1;
  var nextBankFDId : Nat = 1;
  var nextTransactionId : TransactionId = 1;
  var nextVendorId : VendorId = 1;

  // ========== Authorization ==========
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ========== Storage ==========
  include MixinStorage();

  let investments = Map.empty<InvestmentId, Investment>();
  let bankFDs = Map.empty<Nat, BankFD>();
  let mutualFunds = Map.empty<Nat, MutualFund>();
  let shares = Map.empty<Nat, Share>();
  let transactions = Map.empty<Text, (Text, Int, FlowType, TransactionId)>();
  let vendorComparisons = Map.empty<Text, Nat>();
  let usedVendorComparisons = Set.empty<Text>();

  let persistentUserProfiles = Map.empty<Principal, UserProfile>();
  let persistentAadhaarVerifications = Map.empty<Principal, AadhaarVerification>();
  let persistentPanVerifications = Map.empty<Principal, PanVerification>();

  // ========== User Profile ==========
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    persistentUserProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(_user : Principal) : async ?UserProfile {
    if (caller != _user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile or admin access required");
    };
    persistentUserProfiles.get(_user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    persistentUserProfiles.add(caller, profile);
  };

  // ========== Investment Management ==========
  type InvestmentUpdate = {
    category : InvestmentCategory;
    name : Text;
    investedAmount : RsPaisa;
    currentValue : RsPaisa;
    purchaseDate : Int;
    notes : Text;
  };

  public shared ({ caller }) func createInvestment(data : InvestmentUpdate) : async InvestmentId {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can create investments");
    };

    let now = Time.now();
    let investment : Investment = {
      id = nextInvestmentId;
      user = caller;
      category = data.category;
      name = data.name;
      investedAmount = data.investedAmount;
      currentValue = data.currentValue;
      purchaseDate = data.purchaseDate;
      notes = data.notes;
      documents = [];
      createdAt = now;
      updatedAt = now;
    };

    investments.add(nextInvestmentId, investment);
    nextInvestmentId += 1;
    investment.id;
  };

  public shared ({ caller }) func updateInvestment(investmentId : InvestmentId, data : InvestmentUpdate) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update investments");
    };

    let investment = investments.get(investmentId);
    let actualInvestment = switch (investment) {
      case (null) { Runtime.trap("Investment not found") };
      case (?foundInvestment) { foundInvestment };
    };

    if (actualInvestment.user != caller) {
      Runtime.trap("Unauthorized: Can only update your own investments");
    };

    let updatedInvestment : Investment = {
      id = actualInvestment.id;
      user = actualInvestment.user;
      category = data.category;
      name = data.name;
      investedAmount = data.investedAmount;
      currentValue = data.currentValue;
      purchaseDate = data.purchaseDate;
      notes = data.notes;
      documents = actualInvestment.documents;
      createdAt = actualInvestment.createdAt;
      updatedAt = Time.now();
    };

    investments.add(investmentId, updatedInvestment);
  };

  public shared ({ caller }) func deleteInvestment(investmentId : InvestmentId) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can delete investments");
    };

    let investment = investments.get(investmentId);
    let actualInvestment = switch (investment) {
      case (null) { Runtime.trap("Investment not found") };
      case (?foundInvestment) { foundInvestment };
    };

    if (actualInvestment.user != caller) {
      Runtime.trap("Unauthorized: Can only delete your own investments");
    };

    investments.remove(investmentId);
  };

  public query ({ caller }) func getInvestment(investmentId : InvestmentId) : async Investment {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access investments");
    };

    let investment = investments.get(investmentId);
    let actualInvestment = switch (investment) {
      case (null) { Runtime.trap("Investment not found") };
      case (?foundInvestment) { foundInvestment };
    };

    if (actualInvestment.user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own investments");
    };
    actualInvestment;
  };

  public query ({ caller }) func listAllUserInvestments() : async [Investment] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can list investments");
    };
    investments.values().filter(
      func(investment) { investment.user == caller }
    ).toArray();
  };

  public query ({ caller }) func filterInvestmentsByCategory(category : InvestmentCategory) : async [Investment] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can filter investments");
    };
    investments.values().filter(
      func(investment) { investment.user == caller and investment.category == category }
    ).toArray();
  };

  public query ({ caller }) func getInvestments(_user : Principal) : async [Investment] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admin can fetch other user investments");
    };
    investments.values().filter(func(investment) { investment.user == _user }).toArray();
  };

  // ========== Document Management ==========
  public shared ({ caller }) func uploadDocument(investmentId : InvestmentId, blob : Storage.ExternalBlob) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can upload documents");
    };

    let investment = investments.get(investmentId);
    let actualInvestment = switch (investment) {
      case (null) { Runtime.trap("Investment not found") };
      case (?foundInvestment) { foundInvestment };
    };

    if (actualInvestment.user != caller) {
      Runtime.trap("Unauthorized: Can only upload documents to your own investments");
    };

    let updatedInvestment : Investment = {
      id = actualInvestment.id;
      user = actualInvestment.user;
      category = actualInvestment.category;
      name = actualInvestment.name;
      investedAmount = actualInvestment.investedAmount;
      currentValue = actualInvestment.currentValue;
      purchaseDate = actualInvestment.purchaseDate;
      notes = actualInvestment.notes;
      documents = actualInvestment.documents.concat([blob]);
      createdAt = actualInvestment.createdAt;
      updatedAt = Time.now();
    };

    investments.add(investmentId, updatedInvestment);
  };

  public query ({ caller }) func getDocuments(investmentId : InvestmentId) : async [Storage.ExternalBlob] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access documents");
    };

    let investment = investments.get(investmentId);
    let actualInvestment = switch (investment) {
      case (null) { Runtime.trap("Investment not found") };
      case (?foundInvestment) { foundInvestment };
    };

    if (actualInvestment.user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view documents of your own investments");
    };
    actualInvestment.documents;
  };

  public shared ({ caller }) func deleteDocument(investmentId : InvestmentId, documentIndex : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can delete documents");
    };

    let investment = investments.get(investmentId);
    let actualInvestment = switch (investment) {
      case (null) { Runtime.trap("Investment not found") };
      case (?foundInvestment) { foundInvestment };
    };

    if (actualInvestment.user != caller) {
      Runtime.trap("Unauthorized: Can only delete documents from your own investments");
    };

    if (documentIndex >= actualInvestment.documents.size()) {
      Runtime.trap("Document index out of bounds");
    };

    let newDocuments = Array.tabulate(
      actualInvestment.documents.size() - 1,
      func(i : Nat) : Storage.ExternalBlob {
        if (i < documentIndex) {
          actualInvestment.documents[i];
        } else {
          actualInvestment.documents[i + 1];
        };
      },
    );

    let updatedInvestment : Investment = {
      id = actualInvestment.id;
      user = actualInvestment.user;
      category = actualInvestment.category;
      name = actualInvestment.name;
      investedAmount = actualInvestment.investedAmount;
      currentValue = actualInvestment.currentValue;
      purchaseDate = actualInvestment.purchaseDate;
      notes = actualInvestment.notes;
      documents = newDocuments;
      createdAt = actualInvestment.createdAt;
      updatedAt = Time.now();
    };

    investments.add(investmentId, updatedInvestment);
  };

  // ========== Dashboard Analytics ==========
  public query ({ caller }) func getAnalytics() : async Analytics {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access analytics");
    };

    let userInvestments = investments.values().filter(func(investment) { investment.user == caller }).toArray();
    let totalInvested = userInvestments.foldLeft(0, func(acc, investment) { acc + investment.investedAmount });
    let totalCurrentValue = userInvestments.foldLeft(0, func(acc, investment) { acc + investment.currentValue });

    {
      totalInvested;
      totalCurrentValue;
      totalProfitLoss = totalCurrentValue - totalInvested;
    };
  };

  // ========== DigiLocker Integration ==========
  public shared ({ caller }) func verifyAadhaar(details : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can verify Aadhaar");
    };
    let verification : AadhaarVerification = {
      status = true;
      details;
      verifiedAt = Time.now();
    };
    persistentAadhaarVerifications.add(caller, verification);
  };

  public shared ({ caller }) func verifyPan(details : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can verify PAN");
    };
    let verification : PanVerification = {
      status = true;
      details;
      verifiedAt = Time.now();
    };
    persistentPanVerifications.add(caller, verification);
  };

  public query ({ caller }) func hasVerifiedAadhaar() : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can check verification status");
    };
    persistentAadhaarVerifications.containsKey(caller);
  };

  public query ({ caller }) func hasVerifiedPan() : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can check verification status");
    };
    persistentPanVerifications.containsKey(caller);
  };

  public query ({ caller }) func getAadhaarVerification() : async ?AadhaarVerification {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access verification details");
    };
    persistentAadhaarVerifications.get(caller);
  };

  public query ({ caller }) func getPanVerification() : async ?PanVerification {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access verification details");
    };
    persistentPanVerifications.get(caller);
  };
};
