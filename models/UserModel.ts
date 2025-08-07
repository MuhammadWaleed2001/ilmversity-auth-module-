export interface UserModel {
  id: number
  name: string
  first_name?: string
  last_name?: string
  username: string
  profilePicture?: string
  email: string
  regNo?: string
  class: string
  mobile?: string
  phone?: string
  address?: string
  cnic?: string
  dateOfBirth?: Date
  gender?: number
  // emailSettings?: UserEmailSettingsModel
  // auth?: AuthModel
  // communication?: UserCommunicationModel
  // address?: UserAddressModel
  // socialNetworks?: UserSocialNetworksModel
}
