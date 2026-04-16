import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Check, ChevronsUpDown, Phone, Mail, User, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const degreeOptions = [
  "B.E.",
  "B.Tech.",
  "B.Sc.",
  "B.Com.",
  "B.A.",
  "B.C.A.",
  "B.B.A.",
  "B.Ed.",
  "Law (LL.B.)",
  "MBBS / Medical",
  "M.E.",
  "M.Tech.",
  "M.Sc.",
  "M.Com.",
  "M.A.",
  "M.C.A.",
  "M.B.A.",
  "Ph.D.",
  "Diploma",
  "Others"
];

const allDegrees = degreeOptions;

const FIELD_REGEX = /^[A-Za-z0-9 .&\-()/]+$/;
const MAX_FIELD_LENGTH = 50;

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    degree: "",
    department: "",
    year: "",
    collegeName: "",
    phoneNumber: ""
  });
  const [openDegree, setOpenDegree] = useState(false);
  const [isOtherDept, setIsOtherDept] = useState(false);
  const [customDept, setCustomDept] = useState("");
  const [customDeptError, setCustomDeptError] = useState("");
  const [isOtherDegree, setIsOtherDegree] = useState(false);
  const [customDegree, setCustomDegree] = useState("");
  const [customDegreeError, setCustomDegreeError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";

  const validateField = (id: string, value: string): string => {
    switch (id) {
      case "name":
        if (!value.trim()) return "Full name is required";
        if (value.trim().length < 2) return "Name must be at least 2 characters";
        if (value.trim().length > 100) return "Name is too long";
        if (!/^[A-Za-z\s.'-]+$/.test(value.trim())) return "Name can only contain letters, spaces, dots, hyphens & apostrophes";
        return "";
      case "email":
        if (!value.trim()) return "Email is required";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return "Enter a valid email address";
        return "";
      case "password":
        if (!value) return "Password is required";
        if (value.length < 6) return "Password must be at least 6 characters";
        return "";
      case "collegeName":
        if (!value.trim()) return "College name is required";
        if (value.trim().length < 2) return "College name must be at least 2 characters";
        return "";
      case "degree":
        if (!value) return isOtherDegree ? "Please enter your degree" : "Please select a degree";
        return "";
      case "department":
        if (!value) return isOtherDept ? "Please enter your department" : "Please select a department";
        return "";
      case "year":
        if (!value) return "Please select your current year";
        return "";
      case "phoneNumber": {
        if (!value.trim()) return "Phone number is required";
        const digits = value.replace(/[^0-9]/g, "");
        if (digits.length < 10) return "Phone number must be at least 10 digits";
        if (digits.length > 15) return "Phone number can't exceed 15 digits";
        if (!/^\+?[0-9\s-]+$/.test(value.trim())) return "Only digits, +, spaces and hyphens allowed";
        return "";
      }
      default:
        return "";
    }
  };

  const handleBlur = (id: string) => {
    setTouched((prev) => ({ ...prev, [id]: true }));
    const error = validateField(id, formData[id as keyof typeof formData]);
    setErrors((prev) => ({ ...prev, [id]: error }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    // Block non-numeric chars for phone (allow + at start, digits, spaces, hyphens)
    if (id === "phoneNumber") {
      const cleaned = value.replace(/[^0-9+\s-]/g, "");
      // Only allow + as the first character
      const sanitized = cleaned.charAt(0) + cleaned.slice(1).replace(/\+/g, "");
      setFormData((prev) => ({ ...prev, phoneNumber: sanitized }));
      if (touched.phoneNumber) {
        const error = validateField("phoneNumber", sanitized);
        setErrors((prev) => ({ ...prev, phoneNumber: error }));
      }
      return;
    }
    setFormData((prev) => ({ ...prev, [id]: value }));
    if (touched[id]) {
      const error = validateField(id, value);
      setErrors((prev) => ({ ...prev, [id]: error }));
    }
  };

  const handleSelectChange = (id: string, value: string) => {
    if (id === "department") {
      if (value === "Others") {
        setIsOtherDept(true);
        setCustomDept("");
        setCustomDeptError("");
        setFormData((prev) => ({ ...prev, department: "" }));
        return;
      }
      setIsOtherDept(false);
      setCustomDept("");
      setCustomDeptError("");
    }
    if (id === "degree") {
      if (value.toLowerCase() === "others") {
        setIsOtherDegree(true);
        setCustomDegree("");
        setCustomDegreeError("");
        setFormData((prev) => ({ ...prev, degree: "" }));
        setOpenDegree(false);
        return;
      }
      setIsOtherDegree(false);
      setCustomDegree("");
      setCustomDegreeError("");
    }
    setFormData((prev) => {
      const updated = { ...prev, [id]: value };
      if (touched[id]) {
        setErrors((prevErr) => ({ ...prevErr, [id]: validateField(id, value) }));
      }
      return updated;
    });
  };

  const handleCustomDeptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.length > MAX_FIELD_LENGTH) return;
    setCustomDept(val);

    if (val.trim() === "") {
      setCustomDeptError("Department is required");
      setFormData({ ...formData, department: "" });
    } else if (!FIELD_REGEX.test(val)) {
      setCustomDeptError("Only letters, numbers, spaces, dots, hyphens & parentheses allowed");
      setFormData({ ...formData, department: "" });
    } else if (val.trim().length < 2) {
      setCustomDeptError("Must be at least 2 characters");
      setFormData({ ...formData, department: "" });
    } else {
      setCustomDeptError("");
      setFormData({ ...formData, department: val.trim() });
    }
  };

  const handleCustomDegreeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.length > MAX_FIELD_LENGTH) return;
    setCustomDegree(val);

    if (val.trim() === "") {
      setCustomDegreeError("Degree is required");
      setFormData({ ...formData, degree: "" });
    } else if (!FIELD_REGEX.test(val)) {
      setCustomDegreeError("Only letters, numbers, spaces, dots, hyphens & parentheses allowed");
      setFormData({ ...formData, degree: "" });
    } else if (val.trim().length < 2) {
      setCustomDegreeError("Must be at least 2 characters");
      setFormData({ ...formData, degree: "" });
    } else {
      setCustomDegreeError("");
      setFormData({ ...formData, degree: val.trim() });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    const allFields = ["name", "email", "password", "collegeName", "degree", "department", "year", "phoneNumber"];
    const allTouched: Record<string, boolean> = {};
    const allErrors: Record<string, string> = {};
    let hasError = false;

    allFields.forEach((field) => {
      allTouched[field] = true;
      const error = validateField(field, formData[field as keyof typeof formData]);
      allErrors[field] = error;
      if (error) hasError = true;
    });

    setTouched(allTouched);
    setErrors(allErrors);

    if (isOtherDegree && customDegreeError) {
      toast.error(customDegreeError);
      return;
    }
    if (isOtherDept && customDeptError) {
      toast.error(customDeptError);
      return;
    }

    if (hasError) {
      const firstError = allFields.find((f) => allErrors[f]);
      if (firstError) toast.error(allErrors[firstError]);
      return;
    }
    try {
      await register(formData);
      toast.success("Account created successfully!");
      navigate(from);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Registration failed";
      toast.error(errorMessage);
    }
  };

  const departments = ["CSE", "ECE", "EEE", "MECH", "CIVIL", "IT", "ADS", "AIML", "Arts", "Science", "Commerce", "Medical", "Bio Medical", "Law", "Media", "Others"];
  const years = ["I Year", "II Year", "III Year", "IV Year"];

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 py-12 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 blur-[130px] rounded-full translate-x-1/4 -translate-y-1/4" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-secondary/10 blur-[130px] rounded-full -translate-x-1/4 translate-y-1/4" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(73,255,0,0.03)_0%,transparent_60%)]" />
      </div>

      <Card className="w-full max-w-lg relative z-10 border-white/10 bg-black/40 backdrop-blur-xl">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-3xl font-bold">Join KRIVVAS '26</CardTitle>
          <CardDescription>Enter your details below to create your account</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                onBlur={() => handleBlur("name")}
                className={touched.name && errors.name ? "border-red-500 focus-visible:ring-red-500" : ""}
                required
              />
              {touched.name && errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={() => handleBlur("email")}
                  className={touched.email && errors.email ? "border-red-500 focus-visible:ring-red-500" : ""}
                  required
                />
                {touched.email && errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={() => handleBlur("password")}
                  className={touched.password && errors.password ? "border-red-500 focus-visible:ring-red-500" : ""}
                  required
                />
                {touched.password && errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="collegeName">College Name</Label>
              <Input
                id="collegeName"
                placeholder="Enter your college name"
                value={formData.collegeName}
                onChange={handleChange}
                onBlur={() => handleBlur("collegeName")}
                className={touched.collegeName && errors.collegeName ? "border-red-500 focus-visible:ring-red-500" : ""}
                required
              />
              {touched.collegeName && errors.collegeName && <p className="text-xs text-red-500">{errors.collegeName}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 flex flex-col">
                <Label htmlFor="degree" className="mb-2">Degree</Label>
                {!isOtherDegree ? (
                  <Popover open={openDegree} onOpenChange={setOpenDegree}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={openDegree}
                        className={cn("justify-between font-normal", touched.degree && errors.degree ? "border-red-500" : "")}
                      >
                        {formData.degree
                          ? allDegrees.find((deg) => deg.toLowerCase() === formData.degree.toLowerCase()) || formData.degree
                          : "Select Degree..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-0" align="start">
                      <Command>
                        <CommandInput placeholder="Search degree..." />
                        <CommandList>
                          <CommandEmpty>No degree found.</CommandEmpty>
                          <CommandGroup>
                            {degreeOptions.map((deg) => (
                              <CommandItem
                                key={deg}
                                value={deg}
                                onSelect={(currentValue) => {
                                  setTouched((prev) => ({ ...prev, degree: true }));
                                  handleSelectChange("degree", currentValue.toLowerCase() === formData.degree.toLowerCase() ? "" : currentValue);
                                  setOpenDegree(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    formData.degree.toLowerCase() === deg.toLowerCase() ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                {deg}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                ) : (
                  <div className="space-y-1">
                    <div className="flex gap-2">
                      <Input
                        id="customDegree"
                        placeholder="Enter your degree"
                        value={customDegree}
                        onChange={handleCustomDegreeChange}
                        maxLength={MAX_FIELD_LENGTH}
                        autoFocus
                        className={cn("flex-1", customDegreeError ? "border-red-500 focus-visible:ring-red-500" : "")}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-xs text-muted-foreground hover:text-white shrink-0"
                        onClick={() => {
                          setIsOtherDegree(false);
                          setCustomDegree("");
                          setCustomDegreeError("");
                          setFormData({ ...formData, degree: "" });
                        }}
                      >
                        Back
                      </Button>
                    </div>
                    {customDegreeError && (
                      <p className="text-xs text-red-500">{customDegreeError}</p>
                    )}
                    <p className="text-[10px] text-muted-foreground">{customDegree.length}/{MAX_FIELD_LENGTH} characters</p>
                  </div>
                )}
                {!isOtherDegree && touched.degree && errors.degree && <p className="text-xs text-red-500">{errors.degree}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select
                  onValueChange={(v) => {
                    handleSelectChange("department", v);
                    setTouched((prev) => ({ ...prev, department: true }));
                  }}
                  value={isOtherDept ? "Others" : formData.department}
                >
                  <SelectTrigger id="department" className={touched.department && errors.department && !isOtherDept ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select Department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {isOtherDept && (
                  <div className="space-y-1 mt-2">
                    <Input
                      id="customDepartment"
                      placeholder="Enter your department"
                      value={customDept}
                      onChange={handleCustomDeptChange}
                      maxLength={MAX_FIELD_LENGTH}
                      autoFocus
                      className={customDeptError ? "border-red-500 focus-visible:ring-red-500" : ""}
                    />
                    {customDeptError && (
                      <p className="text-xs text-red-500">{customDeptError}</p>
                    )}
                    <p className="text-[10px] text-muted-foreground">{customDept.length}/{MAX_FIELD_LENGTH} characters</p>
                  </div>
                )}
                {!isOtherDept && touched.department && errors.department && <p className="text-xs text-red-500">{errors.department}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="year">Current Year</Label>
                <Select
                  onValueChange={(v) => {
                    handleSelectChange("year", v);
                    setTouched((prev) => ({ ...prev, year: true }));
                  }}
                  value={formData.year}
                >
                  <SelectTrigger id="year" className={touched.year && errors.year ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select Year" />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((y) => (
                      <SelectItem key={y} value={y}>
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {touched.year && errors.year && <p className="text-xs text-red-500">{errors.year}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Input
                  id="phoneNumber"
                  type="tel"
                  inputMode="numeric"
                  placeholder="+91 1234567890"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  onBlur={() => handleBlur("phoneNumber")}
                  maxLength={16}
                  className={touched.phoneNumber && errors.phoneNumber ? "border-red-500 focus-visible:ring-red-500" : ""}
                  required
                />
                {touched.phoneNumber && errors.phoneNumber && <p className="text-xs text-red-500">{errors.phoneNumber}</p>}
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4 pt-2">
            <Button type="submit" className="w-full text-lg h-12" disabled={isLoading}>
              {isLoading ? "Creating Account..." : "Register Now"}
            </Button>
            <div className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                to="/login"
                state={{ from }}
                className="font-semibold text-primary hover:underline underline-offset-4"
              >
                Login
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>

      {/* Help Section */}
      <div className="mt-8 max-w-3xl w-full mx-auto px-2 md:px-4">
        <div className="relative">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/30 to-secondary/30 rounded-3xl blur-xl opacity-20 transition duration-1000"></div>
          <div className="relative glass border-white/10 rounded-3xl p-5 md:p-8 overflow-hidden">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8">
              {/* Header Group */}
              <div className="flex items-center gap-4 md:gap-5 self-start md:self-auto">
                <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-[0_0_20px_rgba(73,255,0,0.1)]">
                  <Phone className="w-6 h-6 md:w-7 md:h-7" />
                </div>
                <div>
                  <h4 className="font-black uppercase italic tracking-tighter text-xl md:text-2xl leading-none flex items-center gap-2">
                    Contact <span className="text-primary">Details</span>
                  </h4>
                  <p className="text-[10px] text-muted-foreground font-medium mt-1 uppercase tracking-widest opacity-60">Event Coordinators</p>
                </div>
              </div>

              {/* Email Badge */}
              <a
                href="mailto:sonamoderntheatre@gmail.com"
                className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-full border border-white/10 hover:bg-primary/10 hover:border-primary/20 transition-all group w-full md:w-auto justify-center"
              >
                <Mail className="w-4 h-4 text-primary group-hover:scale-110 transition-transform shrink-0" />
                <span className="text-xs md:text-sm font-bold tracking-tight break-all md:break-normal">sonamoderntheatre@gmail.com</span>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 mt-6 md:mt-8">
              {[
                { name: "Dr M Renuga", role: "Coordinator", phone: "+91 98436 82314" },
                { name: "Dr M Senthil Vadivu", role: "Coordinator", phone: "+91 86105 87389" },
                { name: "Sridhar", role: "Coordinator", phone: "+91 93602 25719" }
              ].map((contact, idx) => (
                <a
                  key={idx}
                  href={`tel:${contact.phone.replace(/\s/g, '')}`}
                  className="group/contact relative flex flex-col p-4 bg-white/5 rounded-2xl border border-white/10 hover:border-primary/30 hover:bg-primary/5 transition-all outline-none focus:ring-2 ring-primary/20"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/50">{contact.role}</span>
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center scale-100 md:scale-0 group-hover/contact:scale-100 transition-transform">
                      <Phone className="w-3 h-3 text-primary" />
                    </div>
                  </div>
                  <p className="text-sm font-black uppercase italic tracking-tight group-hover/contact:text-primary transition-colors">{contact.name}</p>
                  <p className="text-xs font-bold text-muted-foreground mt-0.5">{contact.phone}</p>
                </a>
              ))}
            </div>

            <div className="mt-6 flex justify-center">
              <p className="text-[10px] text-muted-foreground font-medium italic opacity-40 uppercase tracking-widest text-center">
                Available for event related queries
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
